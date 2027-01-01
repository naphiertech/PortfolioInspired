"use client";

/**
 * Realistic procedural Web Audio foley synthesizer for the Atlas Computer centerpiece.
 * Synthesizes glass impacts, fractures, CRT implosion + falling shards, electric arcs,
 * cursor swarm flutter, PS/2 plug-in/unplug clicks, heart chimes, and fiery Dap-Up
 * slap + shockwave explosion + flame crackle/surge with zero external audio files.
 */

export interface AtlasSfxEngine {
  setEnabled: (enabled: boolean) => void;
  unlock: () => void;
  playSwarmBurst: () => void;
  playSwarmTick: (pan?: number) => void;
  playGlassThud: (strength?: number) => void;
  playGlassCrack: (level: number) => void;
  playGlassShatter: () => void;
  playElectricSpark: () => void;
  playCursorAlert: () => void;
  playCursorScamper: () => void;
  playHeartPop: () => void;
  playMousePlugIn: () => void;
  playMouseUnplug: () => void;
  playHypnoJolt: () => void;
  playDapWindup: () => void;
  playDapStar: () => void;
  playDapExplosion: () => void;
  playFireSurge: () => void;
  playFireCool: () => void;
  setFireLoop: (active: boolean) => void;
  playReplay: () => void;
  destroy: () => void;
}

export function createAtlasSfx(): AtlasSfxEngine {
  let ctx: AudioContext | null = null;
  let noiseBuf: AudioBuffer | null = null;
  let enabled = true;
  let destroyed = false;

  let lastSwarmTick = 0;
  let lastHeartAt = 0;
  let lastThudAt = 0;
  let lastSparkAt = 0;
  let heartStep = 0;

  // Ambient fire loop state
  let fireActive = false;
  let fireGain: GainNode | null = null;
  let fireSrc: AudioBufferSourceNode | null = null;
  let firePopTimer: number | null = null;

  const ensureCtx = (): AudioContext | null => {
    if (!enabled || destroyed || typeof window === "undefined") return null;
    if (!ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx.state === "running" ? ctx : null;
  };

  const getNoiseBuffer = (c: AudioContext): AudioBuffer => {
    if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
    const len = c.sampleRate * 2;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = Math.random() * 2 - 1;
    }
    noiseBuf = buf;
    return buf;
  };

  const connectPanned = (c: AudioContext, node: AudioNode, pan = 0) => {
    if (typeof c.createStereoPanner === "function" && Math.abs(pan) > 0.01) {
      const panner = c.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), c.currentTime);
      node.connect(panner);
      panner.connect(c.destination);
    } else {
      node.connect(c.destination);
    }
  };

  const unlock = () => {
    if (destroyed || typeof window === "undefined") return;
    if (!ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctor) ctx = new Ctor();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
  };

  const onUserUnlock = () => unlock();
  if (typeof window !== "undefined") {
    window.addEventListener("pointerdown", onUserUnlock, { passive: true });
    window.addEventListener("keydown", onUserUnlock, { passive: true });
    window.addEventListener("touchstart", onUserUnlock, { passive: true });
  }

  const stopFireLoop = () => {
    fireActive = false;
    if (firePopTimer !== null) {
      window.clearTimeout(firePopTimer);
      firePopTimer = null;
    }
    if (fireGain && ctx) {
      try {
        const now = ctx.currentTime;
        fireGain.gain.cancelScheduledValues(now);
        fireGain.gain.setValueAtTime(Math.max(0.0001, fireGain.gain.value), now);
        fireGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        const s = fireSrc;
        window.setTimeout(() => {
          try {
            s?.stop();
            s?.disconnect();
          } catch {
            // Ignore stop errors
          }
        }, 210);
      } catch {
        // Ignore
      }
    }
    fireGain = null;
    fireSrc = null;
  };

  const scheduleFirePop = () => {
    if (!fireActive || destroyed) return;
    firePopTimer = window.setTimeout(() => {
      if (!fireActive || destroyed) return;
      const c = ensureCtx();
      if (c) {
        const now = c.currentTime;
        const src = c.createBufferSource();
        src.buffer = getNoiseBuffer(c);
        const bp = c.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(2200 + Math.random() * 3400, now);
        bp.Q.setValueAtTime(6 + Math.random() * 8, now);
        const g = c.createGain();
        const peak = 0.03 + Math.random() * 0.045;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.025 + Math.random() * 0.03);
        src.connect(bp);
        bp.connect(g);
        connectPanned(c, g, (Math.random() - 0.5) * 0.5);
        src.start(now, Math.random() * 1.4, 0.07);
      }
      scheduleFirePop();
    }, 90 + Math.random() * 210);
  };

  const setFireLoop = (active: boolean) => {
    if (active === fireActive) return;
    if (!active || !enabled) {
      stopFireLoop();
      return;
    }
    const c = ensureCtx();
    if (!c) return;
    fireActive = true;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = getNoiseBuffer(c);
    src.loop = true;

    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(420, now);
    lp.Q.setValueAtTime(1.4, now);

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.35);

    src.connect(lp);
    lp.connect(g);
    g.connect(c.destination);
    src.start(now);

    fireSrc = src;
    fireGain = g;
    scheduleFirePop();
  };

  /** Opening CRT degauss + pressurized swarm rush */
  const playSwarmBurst = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    // 1. Subtle CRT degauss low thump
    const sub = c.createOscillator();
    const subG = c.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(78, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.32);
    subG.gain.setValueAtTime(0.0001, now);
    subG.gain.linearRampToValueAtTime(0.11, now + 0.02);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    sub.connect(subG);
    subG.connect(c.destination);
    sub.start(now);
    sub.stop(now + 0.38);

    // 2. Airy rush of cursors pouring out
    const src = c.createBufferSource();
    src.buffer = getNoiseBuffer(c);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + 0.25);
    bp.frequency.exponentialRampToValueAtTime(680, now + 1.15);
    bp.Q.setValueAtTime(1.6, now);

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now, 0, 1.3);
  };

  /** Organic micro-flutter tick as cursors stream out of CRT */
  const playSwarmTick = (pan = 0) => {
    const nowMs = performance.now();
    if (nowMs - lastSwarmTick < 68 + Math.random() * 44) return;
    lastSwarmTick = nowMs;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    // Crisp airy wing-tick + micro click
    const src = c.createBufferSource();
    src.buffer = getNoiseBuffer(c);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1900 + Math.random() * 2100, now);
    bp.Q.setValueAtTime(4.5, now);

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.022 + Math.random() * 0.014, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

    src.connect(bp);
    bp.connect(g);
    connectPanned(c, g, pan);
    src.start(now, Math.random() * 1.5, 0.04);
  };

  /** Hollow thick CRT glass bump when trapped cursor lunges against the glass */
  const playGlassThud = (strength = 1) => {
    const nowMs = performance.now();
    if (nowMs - lastThudAt < 110) return;
    lastThudAt = nowMs;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const amp = Math.max(0.4, Math.min(1.2, strength));

    // Thick glass body thump
    const body = c.createOscillator();
    const bodyG = c.createGain();
    body.type = "triangle";
    body.frequency.setValueAtTime(270 + Math.random() * 40, now);
    body.frequency.exponentialRampToValueAtTime(105, now + 0.055);
    bodyG.gain.setValueAtTime(0.11 * amp, now);
    bodyG.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    body.connect(bodyG);
    bodyG.connect(c.destination);
    body.start(now);
    body.stop(now + 0.07);

    // High-Q hollow CRT glass tap ring
    const ring = c.createOscillator();
    const ringG = c.createGain();
    ring.type = "sine";
    ring.frequency.setValueAtTime(1880 + Math.random() * 240, now);
    ringG.gain.setValueAtTime(0.038 * amp, now);
    ringG.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    ring.connect(ringG);
    ringG.connect(c.destination);
    ring.start(now);
    ring.stop(now + 0.05);
  };

  /** Sharp realistic glass fracture crack (escalates across levels 1 -> 2 -> 3) */
  const playGlassCrack = (level: number) => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const intensity = Math.min(3, Math.max(1, level));

    // Impact knuckle/glass thump
    const thump = c.createOscillator();
    const thumpG = c.createGain();
    thump.type = "sine";
    thump.frequency.setValueAtTime(185 + intensity * 18, now);
    thump.frequency.exponentialRampToValueAtTime(62, now + 0.08);
    thumpG.gain.setValueAtTime(0.14 + intensity * 0.03, now);
    thumpG.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    thump.connect(thumpG);
    thumpG.connect(c.destination);
    thump.start(now);
    thump.stop(now + 0.095);

    // Multi-snap brittle fracture transients
    const snaps = 2 + intensity;
    for (let i = 0; i < snaps; i++) {
      const t = now + i * (0.009 + Math.random() * 0.011);
      const src = c.createBufferSource();
      src.buffer = getNoiseBuffer(c);
      const hp = c.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.setValueAtTime(3200 + Math.random() * 3800, t);
      hp.Q.setValueAtTime(3.2, t);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime((0.16 + intensity * 0.03) * (1 - i * 0.14), t + 0.0015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.032 + Math.random() * 0.02);
      src.connect(hp);
      hp.connect(g);
      connectPanned(c, g, (Math.random() - 0.5) * 0.4);
      src.start(t, Math.random() * 1.4, 0.06);
    }

    // Crystalline stress-ring overtones
    const freqs = [2950, 4420, 6180];
    freqs.forEach((f, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f + (Math.random() - 0.5) * 180, now);
      g.gain.setValueAtTime((0.035 + intensity * 0.012) / (idx + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08 + idx * 0.025);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    });
  };

  /** Full CRT glass implosion shatter + cascading falling glass shard tinkles */
  const playGlassShatter = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    // 1. Vacuum CRT pop + heavy glass break crunch
    const pop = c.createOscillator();
    const popG = c.createGain();
    pop.type = "sine";
    pop.frequency.setValueAtTime(145, now);
    pop.frequency.exponentialRampToValueAtTime(34, now + 0.22);
    popG.gain.setValueAtTime(0.28, now);
    popG.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    pop.connect(popG);
    popG.connect(c.destination);
    pop.start(now);
    pop.stop(now + 0.26);

    const crunch = c.createBufferSource();
    crunch.buffer = getNoiseBuffer(c);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2600, now);
    bp.frequency.exponentialRampToValueAtTime(950, now + 0.26);
    bp.Q.setValueAtTime(0.9, now);
    const cg = c.createGain();
    cg.gain.setValueAtTime(0.32, now);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    crunch.connect(bp);
    bp.connect(cg);
    cg.connect(c.destination);
    crunch.start(now, 0, 0.3);

    // 2. Cascading shower of 16 glass shards hitting the floor
    for (let i = 0; i < 16; i++) {
      const delay = 0.04 + Math.pow(i / 16, 1.35) * 0.68 + Math.random() * 0.045;
      const t = now + delay;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = i % 3 === 0 ? "triangle" : "sine";
      const baseFreq = 2500 + Math.random() * 5200;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * (0.94 + Math.random() * 0.05), t + 0.07);
      const amp = (0.055 + Math.random() * 0.04) * (1 - delay * 0.75);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(Math.max(0.006, amp), t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045 + Math.random() * 0.065);
      osc.connect(g);
      connectPanned(c, g, (Math.random() - 0.5) * 1.1);
      osc.start(t);
      osc.stop(t + 0.12);
    }
  };

  /** High-voltage electrical arc inside the broken CRT */
  const playElectricSpark = () => {
    const nowMs = performance.now();
    if (nowMs - lastSparkAt < 450) return;
    lastSparkAt = nowMs;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    // 120Hz AC arc buzz
    const buzz = c.createOscillator();
    const buzzG = c.createGain();
    buzz.type = "sawtooth";
    buzz.frequency.setValueAtTime(120 + Math.random() * 25, now);
    const hp = c.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.setValueAtTime(2400, now);
    hp.Q.setValueAtTime(2.5, now);
    buzzG.gain.setValueAtTime(0.0001, now);
    buzzG.gain.linearRampToValueAtTime(0.065, now + 0.004);
    buzzG.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    buzz.connect(hp);
    hp.connect(buzzG);
    buzzG.connect(c.destination);
    buzz.start(now);
    buzz.stop(now + 0.08);

    // Sharp snap crackle
    const src = c.createBufferSource();
    src.buffer = getNoiseBuffer(c);
    const f = c.createBiquadFilter();
    f.type = "highpass";
    f.frequency.setValueAtTime(3600, now);
    const g = c.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    src.connect(f);
    f.connect(g);
    g.connect(c.destination);
    src.start(now, Math.random() * 1.3, 0.06);
  };

  /** Crisp `!` alert ping when escaped cursor spots freedom */
  const playCursorAlert = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const notes = [880, 1318.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  };

  /** Quick playful scamper ticks as cursor hops out & runs away */
  const playCursorScamper = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.065;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420 + i * 55 + (i % 2) * 80, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.032);
      g.gain.setValueAtTime(0.05 * (1 - i * 0.11), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
      osc.connect(g);
      connectPanned(c, g, -i * 0.15);
      osc.start(t);
      osc.stop(t + 0.04);
    }
  };

  /** Delicate pentatonic glass bubble chime when hearts float up */
  const playHeartPop = () => {
    const nowMs = performance.now();
    if (nowMs - lastHeartAt < 320) return;
    lastHeartAt = nowMs;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const scale = [659.25, 783.99, 880, 1046.5, 1174.66];
    const freq = scale[heartStep++ % scale.length];

    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.04, now + 0.09);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  };

  /** Mechanical PS/2 mouse connector seating click + power-up hum */
  const playMousePlugIn = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    // 1. Housing thud + metallic latch snap
    const thud = c.createOscillator();
    const thudG = c.createGain();
    thud.type = "triangle";
    thud.frequency.setValueAtTime(340, now);
    thud.frequency.exponentialRampToValueAtTime(110, now + 0.04);
    thudG.gain.setValueAtTime(0.14, now);
    thudG.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    thud.connect(thudG);
    thudG.connect(c.destination);
    thud.start(now);
    thud.stop(now + 0.05);

    const latch = c.createOscillator();
    const latchG = c.createGain();
    latch.type = "square";
    latch.frequency.setValueAtTime(2100, now + 0.025);
    latch.frequency.exponentialRampToValueAtTime(950, now + 0.048);
    latchG.gain.setValueAtTime(0.06, now + 0.025);
    latchG.gain.exponentialRampToValueAtTime(0.0001, now + 0.052);
    latch.connect(latchG);
    latchG.connect(c.destination);
    latch.start(now + 0.025);
    latch.stop(now + 0.055);

    // 2. Retro peripheral lock chime
    const chime = c.createOscillator();
    const chimeG = c.createGain();
    chime.type = "sine";
    chime.frequency.setValueAtTime(440, now + 0.055);
    chime.frequency.exponentialRampToValueAtTime(660, now + 0.16);
    chimeG.gain.setValueAtTime(0.0001, now + 0.055);
    chimeG.gain.linearRampToValueAtTime(0.065, now + 0.07);
    chimeG.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    chime.connect(chimeG);
    chimeG.connect(c.destination);
    chime.start(now + 0.055);
    chime.stop(now + 0.24);
  };

  /** Crisp connector pull-out pop + cord snap recoil */
  const playMouseUnplug = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.065);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  };

  /** Punchy resonant zap when clicking in hypno-drive mode */
  const playHypnoJolt = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sawtooth";
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.11);
    bp.Q.setValueAtTime(5, now);
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.11);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  };

  /** Rising air-draw whoosh during dap-up glide/brace */
  const playDapWindup = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = getNoiseBuffer(c);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(260, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + 0.48);
    bp.Q.setValueAtTime(2.4, now);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.42);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now, 0, 0.58);
  };

  /** Bright anime/retro star gleam chime on the 13-frame star flash */
  const playDapStar = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    [1318.5, 1975.5, 2637].forEach((freq, idx) => {
      const t = now + idx * 0.032;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.065 / (idx + 1), t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  };

  /** Legendary crisp dap-up slap + cinematic sub-bass shockwave + fiery blast */
  const playDapExplosion = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    // 1. Razor-sharp palm dap slap transient
    const slap = c.createBufferSource();
    slap.buffer = getNoiseBuffer(c);
    const slapBp = c.createBiquadFilter();
    slapBp.type = "bandpass";
    slapBp.frequency.setValueAtTime(1750, now);
    slapBp.Q.setValueAtTime(1.1, now);
    const slapG = c.createGain();
    slapG.gain.setValueAtTime(0.45, now);
    slapG.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    slap.connect(slapBp);
    slapBp.connect(slapG);
    slapG.connect(c.destination);
    slap.start(now, 0, 0.08);

    // 2. Massive sub-bass shockwave boom
    const boom = c.createOscillator();
    const boomG = c.createGain();
    boom.type = "sine";
    boom.frequency.setValueAtTime(118, now + 0.01);
    boom.frequency.exponentialRampToValueAtTime(26, now + 0.85);
    boomG.gain.setValueAtTime(0.0001, now);
    boomG.gain.linearRampToValueAtTime(0.42, now + 0.018);
    boomG.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
    boom.connect(boomG);
    boomG.connect(c.destination);
    boom.start(now);
    boom.stop(now + 1.1);

    // 3. Fiery explosion roar sweeping down
    const roar = c.createBufferSource();
    roar.buffer = getNoiseBuffer(c);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2800, now + 0.015);
    lp.frequency.exponentialRampToValueAtTime(180, now + 1.35);
    lp.Q.setValueAtTime(0.8, now);
    const roarG = c.createGain();
    roarG.gain.setValueAtTime(0.0001, now);
    roarG.gain.linearRampToValueAtTime(0.32, now + 0.025);
    roarG.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    roar.connect(lp);
    lp.connect(roarG);
    roarG.connect(c.destination);
    roar.start(now, 0, 1.45);
  };

  /** Punchy flame flare whoosh on click-to-surge while burning */
  const playFireSurge = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = getNoiseBuffer(c);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(460, now);
    bp.frequency.exponentialRampToValueAtTime(1550, now + 0.09);
    bp.frequency.exponentialRampToValueAtTime(280, now + 0.45);
    bp.Q.setValueAtTime(1.2, now);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now, Math.random() * 0.6, 0.52);

    const sub = c.createOscillator();
    const subG = c.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(92, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.28);
    subG.gain.setValueAtTime(0.16, now);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    sub.connect(subG);
    subG.connect(c.destination);
    sub.start(now);
    sub.stop(now + 0.32);
  };

  /** Soft ember steam sizzle as clasped fire cools down */
  const playFireCool = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = getNoiseBuffer(c);
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(2900, now);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    src.connect(hp);
    hp.connect(g);
    g.connect(c.destination);
    src.start(now, 0, 0.78);
  };

  /** Subtle reverse CRT rewind chime on Replay/Reset */
  const playReplay = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.14);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  };

  return {
    setEnabled(v: boolean) {
      enabled = v;
      if (!v) stopFireLoop();
    },
    unlock,
    playSwarmBurst,
    playSwarmTick,
    playGlassThud,
    playGlassCrack,
    playGlassShatter,
    playElectricSpark,
    playCursorAlert,
    playCursorScamper,
    playHeartPop,
    playMousePlugIn,
    playMouseUnplug,
    playHypnoJolt,
    playDapWindup,
    playDapStar,
    playDapExplosion,
    playFireSurge,
    playFireCool,
    setFireLoop,
    playReplay,
    destroy() {
      destroyed = true;
      stopFireLoop();
      if (typeof window !== "undefined") {
        window.removeEventListener("pointerdown", onUserUnlock);
        window.removeEventListener("keydown", onUserUnlock);
        window.removeEventListener("touchstart", onUserUnlock);
      }
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}
