"use client";

import React, { useEffect, useReducer, useRef } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { useUISound } from "@/context/SoundContext";
import {
  createChristmasTreeAudio,
  type ChristmasTreeAudioAdapter,
} from "./christmasTreeAudio";
import {
  christmasTreeReducer,
  INITIAL_CHRISTMAS_TREE_STATE,
} from "./christmasTreeState";
import {
  ChristmasPresentsPixelSvg,
  ChristmasTreePixelSvg,
} from "./ChristmasTreePixelArt";
import styles from "./ChristmasTreeGutter.module.css";

interface ChristmasTreeGutterProps {
  className?: string;
}

/**
 * ChristmasTreeGutter
 *
 * Interactive pixel-art evergreen Christmas tree and wrapped presents anchored
 * in the right 96px blueprint bay beside the Hero during December.
 * Clicking the tree cycles light modes (twinkle -> steady -> off);
 * clicking the presents bounces a gift with a pixel sparkle & 8-bit chime.
 */
export function ChristmasTreeGutter({
  className = "",
}: ChristmasTreeGutterProps) {
  const { resolvedTheme } = useTheme();
  const { isSoundEnabled, playHover } = useUISound();
  const [state, dispatch] = useReducer(
    christmasTreeReducer,
    INITIAL_CHRISTMAS_TREE_STATE
  );
  const audioRef = useRef<ChristmasTreeAudioAdapter | null>(null);

  const isDark = resolvedTheme === "dark";
  const lightsOn = state.lightMode !== "off";

  const getAudio = () => {
    if (!audioRef.current) {
      audioRef.current = createChristmasTreeAudio();
    }
    return audioRef.current;
  };

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const handleTreeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const nextMode =
      state.lightMode === "twinkle"
        ? "steady"
        : state.lightMode === "steady"
          ? "off"
          : "twinkle";

    if (isSoundEnabled) {
      getAudio().playLightsChime(nextMode);
    }

    dispatch({ type: "CYCLE_LIGHTS" });
  };

  const handlePresentsClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    if (isSoundEnabled) {
      getAudio().playGiftPop();
    }

    dispatch({ type: "CLICK_GIFT" });
  };

  const treeTitle =
    state.lightMode === "twinkle"
      ? "Christmas tree lights: twinkling (click for steady)"
      : state.lightMode === "steady"
        ? "Christmas tree lights: steady (click to turn off)"
        : "Christmas tree lights: off (click to twinkle)";

  return (
    <div className={`${styles.gridlineAnchor} ${className}`}>
      <div className={styles.stage}>
        {/* Ambient radial holiday aura when lights are active */}
        <div
          aria-hidden="true"
          className={`${styles.lightRig} ${
            isDark ? styles.lightRigDark : styles.lightRigLight
          } ${lightsOn ? styles.lightRigActive : ""}`}
        />

        {/* Interactive pixel Christmas tree */}
        <button
          type="button"
          onClick={handleTreeClick}
          onMouseEnter={playHover}
          aria-label={treeTitle}
          aria-pressed={lightsOn}
          title={treeTitle}
          data-cursor-label="Toggle tree lights."
          className={styles.treeButton}
        >
          <ChristmasTreePixelSvg lightMode={state.lightMode} isDark={isDark} />
        </button>

        {/* Interactive pixel presents nestled at the tree base */}
        <button
          type="button"
          onClick={handlePresentsClick}
          onMouseEnter={playHover}
          aria-label="Shake pixel presents under the Christmas tree"
          title="Click to shake presents"
          data-cursor-label="Shake presents!"
          className={styles.presentsButton}
        >
          <ChristmasPresentsPixelSvg
            giftBounceNonce={state.giftBounceNonce}
            lastGiftIndex={state.lastGiftIndex}
            isDark={isDark}
          />
        </button>
      </div>
    </div>
  );
}

export default ChristmasTreeGutter;
