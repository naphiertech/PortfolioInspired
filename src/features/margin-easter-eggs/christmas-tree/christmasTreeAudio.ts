"use client";

import type { TreeLightMode } from "./christmasTreeState";

export interface ChristmasTreeAudioAdapter {
  playLightsChime: (mode: TreeLightMode) => void;
  playGiftPop: () => void;
  dispose: () => void;
}

/**
 * Self-contained 8-bit Web Audio synthesizer for the December Christmas tree
 * and wrapped presents margin easter egg.
 */
export function createChristmasTreeAudio(): ChristmasTreeAudioAdapter {
  let ctx: AudioContext | null = null;

  const ensureContext = (): AudioContext | null => {
    if (typeof window === "undefined") return null;

    if (!ctx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtxClass) return null;
      ctx = new AudioCtxClass();
    }

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    return ctx;
  };

  const playLightsChime = (mode: TreeLightMode) => {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    try {
      const now = audioCtx.currentTime;
      // Ascending festive triad when lighting/twinkling; gentle descending pair when off
      const notes =
        mode === "off"
          ? [659.25, 523.25]
          : mode === "steady"
            ? [523.25, 659.25, 783.99]
            : [659.25, 783.99, 1046.5];

      notes.forEach((freq, idx) => {
        const start = now + idx * 0.055;
        const osc = audioCtx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);

        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.032, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.18);
      });
    } catch {
      // Ignore blocked Web Audio playback
    }
  };

  const playGiftPop = () => {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    try {
      const now = audioCtx.currentTime;
      const notes = [587.33, 880.0];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.06;
        const osc = audioCtx.createOscillator();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, start);

        const filter = audioCtx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(2200, start);

        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.022, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.15);
      });
    } catch {
      // Ignore blocked Web Audio playback
    }
  };

  const dispose = () => {
    if (ctx) {
      const closing = ctx;
      ctx = null;
      closing.close().catch(() => {});
    }
  };

  return {
    playLightsChime,
    playGiftPop,
    dispose,
  };
}
