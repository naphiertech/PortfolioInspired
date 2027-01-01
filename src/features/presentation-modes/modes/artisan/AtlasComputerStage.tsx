"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Hand, Mouse, RotateCcw } from "lucide-react";
import {
  createAtlasEngine,
  PORT_NORM,
  SCREEN_NORM,
  type AtlasEngineHandle,
  type Point,
  type Rect,
  type WhiteoutState,
} from "./atlasEngine";
import { createAtlasSfx, type AtlasSfxEngine } from "./atlasSfx";
import { useUISound } from "@/context/SoundContext";

interface AtlasComputerStageProps {
  heroSectionRef: React.RefObject<HTMLElement | null>;
  isDark: boolean;
  isHomeActive?: boolean;
  expanded?: boolean;
}

type CursorTool = "none" | "hand" | "mouse";

// ---- Verlet Mouse Cord helpers (exact constants from finnolivertaylor.com) ----
interface CordNode {
  x: number;
  y: number;
  px: number;
  py: number;
}

const CORD_STEP = 1 / 60;
const MOUSE_HOT = { x: 3, y: 3 };
const CORD_ATTACH = { dx: 21 - MOUSE_HOT.x, dy: 21 - MOUSE_HOT.y };
const CORD_CFG = {
  links: 20,
  segment: 7,
  gravity: 1400,
  damping: 0.96,
  iterations: 16,
};
const CORD_MAX_LEN = CORD_CFG.links * CORD_CFG.segment;

function resamplePath(pts: Point[], step: number, maxCount: number): Point[] {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  }
  const total = cum[cum.length - 1];
  const out: Point[] = [];
  let seg = 0;
  for (let i = 0; i < maxCount; i++) {
    const d = i * step;
    if (d > total) break;
    while (seg < cum.length - 2 && cum[seg + 1] < d) seg++;
    const span = cum[seg + 1] - cum[seg];
    const u = span > 0 ? (d - cum[seg]) / span : 0;
    out.push({
      x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * u,
      y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * u,
    });
  }
  return out;
}

const REST_CORD = resamplePath(
  [
    [0, 0], [1, 1], [2, 2], [2, 3], [3, 4], [4, 5], [3, 6], [4, 7], [4, 8],
    [5, 9], [5, 10], [6, 11], [7, 12], [8, 12], [9, 12], [10, 11], [11, 10],
    [11, 9], [10, 8], [10, 7], [10, 6], [9, 5], [9, 4], [10, 3], [11, 2],
    [12, 3], [13, 4], [14, 3], [15, 2], [15, 1], [14, 0], [12, -2], [11, -3],
    [11, -4], [10, -6],
  ].map(([x, y]) => ({ x: 3 * x, y: 3 * y })),
  CORD_CFG.segment,
  CORD_CFG.links
);

function falloffCubic(v: number, lo: number, hi: number): number {
  if (v <= lo) return 1;
  if (v >= hi) return 0;
  const t = (hi - v) / (hi - lo);
  return t * t * t;
}

function mapMouseToScreen(anchor: Point, port: Point, screen: Rect): Point {
  const cx = screen.x + screen.w / 2;
  const cy = screen.y + screen.h / 2;
  const dx = anchor.x - port.x;
  const dy = anchor.y - port.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.001) return { x: cx, y: cy };
  const frac = Math.min(1, dist / 78);
  const ux = dx / dist;
  const uy = dy / dist;
  const halfW = screen.w / 2;
  const halfH = screen.h / 2;
  const rayMax = Math.min(
    Math.abs(ux) < 1e-6 ? Infinity : halfW / Math.abs(ux),
    Math.abs(uy) < 1e-6 ? Infinity : halfH / Math.abs(uy)
  );
  return { x: cx + ux * frac * rayMax, y: cy + uy * frac * rayMax };
}

function stepCordVerlet(
  nodes: CordNode[],
  headX: number,
  headY: number,
  pinTail: Point | null
) {
  const gStep = CORD_CFG.gravity * CORD_STEP * CORD_STEP;
  for (let i = 1; i < nodes.length; i++) {
    const n = nodes[i];
    const vx = (n.x - n.px) * CORD_CFG.damping;
    const vy = (n.y - n.py) * CORD_CFG.damping;
    n.px = n.x;
    n.py = n.y;
    n.x += vx;
    n.y += vy + gStep;
  }
  nodes[0].x = headX;
  nodes[0].y = headY;
  nodes[0].px = headX;
  nodes[0].py = headY;
  if (pinTail) {
    const last = nodes[nodes.length - 1];
    last.x = pinTail.x;
    last.y = pinTail.y;
    last.px = pinTail.x;
    last.py = pinTail.y;
  }
  for (let iter = 0; iter < CORD_CFG.iterations; iter++) {
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const dx = b.x - a.x;
      let dy = b.y - a.y;
      let d = Math.hypot(dx, dy);
      if (d < 1e-4) {
        dy = 0.01;
        d = 0.01;
      }
      const diff = ((d - CORD_CFG.segment) / d) * 0.5;
      const ox = dx * diff;
      const oy = dy * diff;
      const headPinned = i === 0;
      const tailPinned = pinTail !== null && i === nodes.length - 2;
      if (headPinned && !tailPinned) {
        b.x -= 2 * ox;
        b.y -= 2 * oy;
      } else if (tailPinned && !headPinned) {
        a.x += 2 * ox;
        a.y += 2 * oy;
      } else if (!headPinned) {
        a.x += ox;
        a.y += oy;
        b.x -= ox;
        b.y -= oy;
      }
    }
  }
}

// ---- Whiteout Portal ----
function WhiteoutPortal({ white, isDark }: { white: WhiteoutState | null; isDark: boolean }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || !white || white.a <= 0) return null;
  const fullCover =
    white.r >
    Math.hypot(
      Math.max(white.x, window.innerWidth - white.x),
      Math.max(white.y, window.innerHeight - white.y)
    );
  return createPortal(
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100000,
        background: isDark ? "#fafafa" : "#ffffff",
        opacity: white.a,
        clipPath: fullCover
          ? undefined
          : `circle(${white.r}px at ${white.x}px ${white.y}px)`,
        pointerEvents: "auto",
      }}
    />,
    document.body
  );
}

// ---- Pixel Hand Custom Cursor Portal ----
const HAND_IDLE = { src: "/pixel/handgrab.svg", w: 45, h: 51, hot: { x: 9, y: 1 } };
const HAND_PRESS = { src: "/pixel/grasp.svg", w: 39, h: 42, hot: { x: 9, y: 1 } };
const HAND_READY = { src: "/dap/start-yours.png", w: 83, h: 80, hot: { x: 41, y: 36 } };

function HandCursorOverlay({
  active,
  handOffRef,
  handReadyRef,
}: {
  active: boolean;
  handOffRef: React.MutableRefObject<boolean>;
  handReadyRef: React.MutableRefObject<boolean>;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef<Point | null>(null);
  const [pressing, setPressing] = useState(false);
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const track = (e: PointerEvent) => {
      posRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("pointerdown", track, { passive: true });
    return () => {
      window.removeEventListener("pointermove", track);
      window.removeEventListener("pointerdown", track);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("atlas-hand-cursor", active);
    return () => root.classList.remove("atlas-hand-cursor");
  }, [active]);

  const sprite = ready ? HAND_READY : pressing ? HAND_PRESS : HAND_IDLE;

  useEffect(() => {
    if (!active) {
      setPressing(false);
      setReady(false);
      return;
    }
    let raf = 0;
    const tick = () => {
      raf = window.requestAnimationFrame(tick);
      const el = wrapRef.current;
      const pos = posRef.current;
      if (!el || !pos) return;
      el.style.transform = `translate3d(${pos.x - sprite.hot.x}px, ${pos.y - sprite.hot.y}px, 0)`;
      el.style.opacity = handOffRef.current ? "0" : "1";
      const nextReady = Boolean(handReadyRef.current);
      if (nextReady !== ready) setReady(nextReady);
    };
    const onDown = () => setPressing(true);
    const onUp = () => setPressing(false);
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget && wrapRef.current) {
        wrapRef.current.style.opacity = "0";
      }
    };
    raf = window.requestAnimationFrame(tick);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("blur", onUp);
    document.addEventListener("pointerout", onOut);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("blur", onUp);
      document.removeEventListener("pointerout", onOut);
    };
  }, [active, handOffRef, handReadyRef, ready, sprite.hot.x, sprite.hot.y]);

  if (!mounted || !active) return null;

  return createPortal(
    <div
      ref={wrapRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        zIndex: 9999,
        pointerEvents: "none",
        willChange: "transform",
        opacity: 0,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={sprite.src}
        alt=""
        width={sprite.w}
        height={sprite.h}
        draggable={false}
        style={{ display: "block", imageRendering: "pixelated" }}
      />
    </div>,
    document.body
  );
}

// ---- Verlet Mouse + Magnetic Port Cord Portal ----
function MouseCordOverlay({
  active,
  isDark,
  engineRef,
  stageElRef,
  onPluggedChange,
}: {
  active: boolean;
  isDark: boolean;
  engineRef: React.MutableRefObject<AtlasEngineHandle | null>;
  stageElRef: React.RefObject<HTMLElement | null>;
  onPluggedChange: (plugged: boolean) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const posRef = useRef<Point | null>(null);
  const pressRef = useRef(false);
  const pluggedRef = useRef(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const track = (e: PointerEvent) => {
      posRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("pointerdown", track, { passive: true });
    return () => {
      window.removeEventListener("pointermove", track);
      window.removeEventListener("pointerdown", track);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("atlas-mouse-cursor", active);
    return () => root.classList.remove("atlas-mouse-cursor");
  }, [active]);

  useEffect(() => {
    if (!active) {
      if (pluggedRef.current) {
        pluggedRef.current = false;
        onPluggedChange(false);
      }
      engineRef.current?.drive(null);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const idleImg = new Image();
    idleImg.src = "/pixel/your-mouse.svg";
    const pressImg = new Image();
    pressImg.src = "/pixel/your-mouse-clicked.svg";

    let nodes: CordNode[] | null = null;
    let prevAnchor: Point = { x: 0, y: 0 };
    let acc = 0;
    let lastNow = performance.now();
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };
    resize();

    const onDown = () => {
      pressRef.current = true;
    };
    const onUp = () => {
      pressRef.current = false;
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("blur", onUp);
    window.addEventListener("resize", resize);

    const cordColor = isDark ? "#f4f4f5" : "#111111";

    const tick = (now: number) => {
      raf = window.requestAnimationFrame(tick);
      const dt = (now - lastNow) / 1000;
      lastNow = now;
      const ptr = posRef.current;
      if (!ptr) return;

      const anchor: Point = { x: ptr.x + CORD_ATTACH.dx, y: ptr.y + CORD_ATTACH.dy };
      if (!nodes) {
        nodes = REST_CORD.map((p) => ({
          x: anchor.x + p.x,
          y: anchor.y + p.y,
          px: anchor.x + p.x,
          py: anchor.y + p.y,
        }));
        prevAnchor = anchor;
      }

      const engine = engineRef.current;
      const stageEl = stageElRef.current;
      let pinTail: Point | null = null;

      if (engine && stageEl) {
        const port = engine.getPortViewport();
        const scr = engine.getScreenViewport();
        const sr = stageEl.getBoundingClientRect();
        const tail = nodes[nodes.length - 1];
        const dHeadPort = Math.hypot(anchor.x - port.x, anchor.y - port.y);
        const dTailPort = Math.hypot(tail.x - port.x, tail.y - port.y);

        if (pluggedRef.current) {
          if (dHeadPort > CORD_MAX_LEN) {
            pluggedRef.current = false;
            onPluggedChange(false);
            engine.drive(null);
            const ux = (anchor.x - port.x) / dHeadPort;
            const uy = (anchor.y - port.y) / dHeadPort;
            const startIdx = Math.max(0, nodes.length - 6);
            for (let i = nodes.length - 1; i >= startIdx; i--) {
              const w = (i - startIdx + 1) / (nodes.length - startIdx);
              nodes[i].px -= 5 * ux * w;
              nodes[i].py -= 5 * uy * w;
            }
          } else {
            pinTail = port;
            const mapped = mapMouseToScreen(anchor, port, scr);
            engine.drive({ x: mapped.x - sr.left, y: mapped.y - sr.top });
          }
        } else {
          const headPull = falloffCubic(dHeadPort, 0.6 * CORD_MAX_LEN, 0.72 * CORD_MAX_LEN);
          const tailNear =
            dTailPort <= 16
              ? 1
              : dTailPort >= 84
                ? 0
                : 0.14 + 0.86 * Math.pow((84 - dTailPort) / 68, 2);
          const pull =
            headPull <= 0
              ? 0
              : headPull * Math.max(tailNear, falloffCubic(dHeadPort, 16, 74));
          if (pull > 0) {
            const pulled: Point = {
              x: tail.x + (port.x - tail.x) * pull * 0.8,
              y: tail.y + (port.y - tail.y) * pull * 0.8,
            };
            pinTail = pulled;
            if (
              Math.hypot(pulled.x - port.x, pulled.y - port.y) <= 16 &&
              dHeadPort <= 0.72 * CORD_MAX_LEN
            ) {
              pluggedRef.current = true;
              onPluggedChange(true);
              pinTail = port;
              const mapped = mapMouseToScreen(anchor, port, scr);
              engine.drive({ x: mapped.x - sr.left, y: mapped.y - sr.top });
            }
          }
        }
      }

      acc = Math.min(acc + dt, 0.25);
      const steps = Math.floor(acc / CORD_STEP);
      if (steps > 0) {
        for (let s = 1; s <= steps; s++) {
          const u = s / steps;
          stepCordVerlet(
            nodes,
            prevAnchor.x + (anchor.x - prevAnchor.x) * u,
            prevAnchor.y + (anchor.y - prevAnchor.y) * u,
            pinTail
          );
        }
        acc -= steps * CORD_STEP;
      }
      prevAnchor = anchor;

      const drawX = Math.round(ptr.x) - MOUSE_HOT.x;
      const drawY = Math.round(ptr.y) - MOUSE_HOT.y;
      const snap3 = (v: number, base: number) => base + 3 * Math.round((v - base) / 3);

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.fillStyle = cordColor;
      for (const p of resamplePath(nodes, 3, 46)) {
        ctx.fillRect(snap3(p.x, drawX), snap3(p.y, drawY), 3, 3);
      }
      const img = pressRef.current ? pressImg : idleImg;
      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, drawX, drawY, 24, 24);
      }
    };

    raf = window.requestAnimationFrame(tick);
    const currentEngine = engineRef.current;
    return () => {
      window.cancelAnimationFrame(raf);
      pressRef.current = false;
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("blur", onUp);
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      currentEngine?.drive(null);
    };
  }, [active, isDark, engineRef, stageElRef, onPluggedChange]);

  if (!mounted || !active) return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[120]"
    />,
    document.body
  );
}

// ---- Main Component ----
export function AtlasComputerStage({
  heroSectionRef,
  isDark,
  isHomeActive = true,
  expanded = false,
}: AtlasComputerStageProps) {
  const { isSoundEnabled, playClick, playHover } = useUISound();
  const statueSlotRef = useRef<HTMLDivElement | null>(null);
  const stageOverlayRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const glowCoreRef = useRef<HTMLDivElement | null>(null);
  const handBtnRef = useRef<HTMLButtonElement | null>(null);

  const poseBowedRef = useRef<HTMLImageElement | null>(null);
  const poseUpRef = useRef<HTMLImageElement | null>(null);
  const poseForwardRef = useRef<HTMLImageElement | null>(null);
  const poseBrokenRef = useRef<HTMLImageElement | null>(null);
  const poseWreckRef = useRef<HTMLImageElement | null>(null);

  const engineRef = useRef<AtlasEngineHandle | null>(null);
  const sfxRef = useRef<AtlasSfxEngine | null>(null);
  const handOffRef = useRef(false);
  const handReadyRef = useRef(false);

  const [tool, setTool] = useState<CursorTool>("none");
  const [plugged, setPlugged] = useState(false);
  const [whiteout, setWhiteout] = useState<WhiteoutState | null>(null);
  const [glassBroken, setGlassBroken] = useState(false);
  const [isTouchViewport, setIsTouchViewport] = useState(false);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setPortalTarget(heroSectionRef.current);
  }, [heroSectionRef]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 899px), (pointer: coarse)");
    const sync = () => setIsTouchViewport(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Sync global sound mute setting into Atlas procedural SFX engine
  useEffect(() => {
    sfxRef.current?.setEnabled(isSoundEnabled);
  }, [isSoundEnabled]);

  const handlePluggedChange = useCallback((nextPlugged: boolean) => {
    setPlugged((prev) => {
      if (prev !== nextPlugged) {
        if (nextPlugged) sfxRef.current?.playMousePlugIn();
        else sfxRef.current?.playMouseUnplug();
      }
      return nextPlugged;
    });
  }, []);

  // Boot the 100% cloned tv-swarm engine once portal overlay & statue slot are mounted
  useEffect(() => {
    const stageEl = stageOverlayRef.current;
    const canvasEl = canvasRef.current;
    const slotEl = statueSlotRef.current;
    if (!stageEl || !canvasEl || !slotEl) return;

    const sfx = createAtlasSfx();
    sfx.setEnabled(isSoundEnabled);
    sfxRef.current = sfx;

    const engine = createAtlasEngine({
      stageEl,
      canvasEl,
      statueSlotEl: slotEl,
      poses: {
        bowed: poseBowedRef.current,
        up: poseUpRef.current,
        forward: poseForwardRef.current,
        broken: poseBrokenRef.current,
        wreck: poseWreckRef.current,
      },
      glowEl: glowRef.current,
      glowCoreEl: glowCoreRef.current,
      handOffRef,
      handReadyRef,
      sfx,
      callbacks: {
        onWhiteoutChange: (w) => setWhiteout(w),
        onGlassChange: (_lvl, phase) => setGlassBroken(phase !== "intact"),
      },
    });
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
      sfx.destroy();
      sfxRef.current = null;
    };
    // isSoundEnabled is synced reactively by the dedicated effect above
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portalTarget]);

  // Re-layout when sidebar expands/collapses
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.layout();
    const t1 = window.setTimeout(() => engine.layout(), 200);
    const t2 = window.setTimeout(() => engine.layout(), 400);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [expanded]);

  // Pause engine cleanly when switching away from Home tab
  useEffect(() => {
    engineRef.current?.setPaused(!isHomeActive);
    if (!isHomeActive) {
      setTool("none");
    }
  }, [isHomeActive]);

  // Sync pixel hand state into engine
  useEffect(() => {
    engineRef.current?.setHandHeld(tool === "hand");
  }, [tool]);

  // Escape restores default cursor
  useEffect(() => {
    if (tool === "none") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTool("none");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tool]);

  const handleToggleHand = useCallback(() => {
    sfxRef.current?.unlock();
    playClick();
    if (isTouchViewport) {
      const btn = handBtnRef.current;
      const rect = btn?.getBoundingClientRect();
      const fx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const fy = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.7;
      engineRef.current?.tapHand(fx, fy);
      return;
    }
    setTool((prev) => (prev === "hand" ? "none" : "hand"));
  }, [isTouchViewport, playClick]);

  const handleToggleMouse = useCallback(() => {
    sfxRef.current?.unlock();
    playClick();
    setTool((prev) => (prev === "mouse" ? "none" : "mouse"));
  }, [playClick]);

  const handleReplay = useCallback(() => {
    sfxRef.current?.unlock();
    sfxRef.current?.playReplay();
    setTool("none");
    setPlugged(false);
    setGlassBroken(false);
    engineRef.current?.replay();
  }, []);

  const handleScreenClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const engine = engineRef.current;
      if (!engine) return;
      if (tool === "hand" || tool === "mouse") return;
      sfxRef.current?.unlock();
      const res = engine.tapGlass(e.clientX, e.clientY);
      if (res) {
        try {
          navigator.vibrate?.(res === "shatter" ? [30, 40, 70] : 14);
        } catch {
          // Ignore vibrate failures
        }
      }
    },
    [tool]
  );

  const poseImgClass =
    "pointer-events-none select-none absolute inset-0 w-full h-full object-contain max-w-none";

  return (
    <div className="relative w-full flex flex-col items-center justify-center pointer-events-auto select-none">
      {/* Full-Hero Canvas Portal so pixel cursor flock streams freely across the entire hero */}
      {portalTarget &&
        createPortal(
          <div
            ref={stageOverlayRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
          >
            {/* Fiery Dap-Up warm orange color-blend glows */}
            <div
              ref={glowRef}
              aria-hidden="true"
              style={{
                position: "absolute",
                borderRadius: "50%",
                background: "#FF7A00",
                mixBlendMode: "color",
                pointerEvents: "none",
                opacity: 0,
                willChange: "opacity, transform",
              }}
            />
            <div
              ref={glowCoreRef}
              aria-hidden="true"
              style={{
                position: "absolute",
                borderRadius: "50%",
                background: "#FF8A1F",
                mixBlendMode: "color",
                pointerEvents: "none",
                opacity: 0,
                willChange: "opacity, transform",
              }}
            />
            <canvas
              ref={canvasRef}
              className="pointer-events-none absolute inset-0 w-full h-full"
            />
          </div>,
          portalTarget
        )}

      {/* Whiteout circle expansion overlay for fiery Dap-Up */}
      <WhiteoutPortal white={whiteout} isDark={isDark} />

      {/* Custom Pixel Hand & Verlet Cord Mouse cursor portals */}
      <HandCursorOverlay
        active={tool === "hand" && !isTouchViewport}
        handOffRef={handOffRef}
        handReadyRef={handReadyRef}
      />
      <MouseCordOverlay
        active={tool === "mouse" && !isTouchViewport}
        isDark={isDark}
        engineRef={engineRef}
        stageElRef={heroSectionRef}
        onPluggedChange={handlePluggedChange}
      />

      {/* Square Atlas Statue Centerpiece Slot (pixel-locked to canvas engine) */}
      <div
        ref={statueSlotRef}
        className={`relative aspect-square transition-[max-width,width] duration-[360ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
          expanded
            ? "w-[84vw] max-w-[390px] sm:max-w-[460px] md:max-w-[500px] lg:max-w-[min(540px,62dvh)] xl:max-w-[min(580px,64dvh)]"
            : "w-[80vw] max-w-[350px] sm:max-w-[400px] md:max-w-[430px] lg:max-w-[450px] xl:max-w-[490px] 2xl:max-w-[520px]"
        }`}
      >
        {/* 5 Pose Layers graded to Artisan sculptural warm Carrara marble & matte graphite */}
        <div
          className="relative w-full h-full transition-[filter] duration-300"
          style={{
            filter: isDark
              ? "grayscale(1) contrast(1.14) brightness(0.95) sepia(0.04) drop-shadow(0 18px 34px rgba(0,0,0,0.68))"
              : "grayscale(1) contrast(1.16) brightness(1.06) sepia(0.08) drop-shadow(0 14px 28px rgba(0,0,0,0.09))",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 0%, black 88%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, black 0%, black 88%, transparent 100%)",
          }}
        >
          {/* eslint-disable @next/next/no-img-element */}
          <img
            ref={poseBowedRef}
            data-pose="bowed"
            src="/tv-swarm/statue-bowed.webp"
            alt=""
            draggable={false}
            className={poseImgClass}
            style={{ opacity: 1 }}
          />
          <img
            ref={poseUpRef}
            data-pose="up"
            src="/tv-swarm/statue-up.webp"
            alt=""
            draggable={false}
            className={poseImgClass}
            style={{ opacity: 0 }}
          />
          <img
            ref={poseBrokenRef}
            data-pose="broken"
            alt=""
            aria-hidden="true"
            draggable={false}
            className={poseImgClass}
            style={{ opacity: 0 }}
          />
          <img
            ref={poseWreckRef}
            data-pose="wreck"
            alt=""
            aria-hidden="true"
            draggable={false}
            className={poseImgClass}
            style={{ opacity: 0 }}
          />
          <img
            ref={poseForwardRef}
            data-pose="forward"
            src="/tv-swarm/statue-forward.webp"
            alt="Greek Atlas statue carrying an IBM PC whose CRT screen holds an interactive pixel cursor"
            draggable={false}
            className={poseImgClass}
            style={{ opacity: 0 }}
          />
          {/* eslint-enable @next/next/no-img-element */}
        </div>

        {/* Interactive CRT Glass Hitbox (tap/click to crack & shatter) */}
        <button
          type="button"
          onClick={handleScreenClick}
          aria-label="Tap CRT screen glass"
          title={
            tool === "none" && !glassBroken
              ? "Click screen glass to crack"
              : undefined
          }
          style={{
            left: `${SCREEN_NORM.x * 100}%`,
            top: `${SCREEN_NORM.y * 100}%`,
            width: `${SCREEN_NORM.w * 100}%`,
            height: `${SCREEN_NORM.h * 100}%`,
          }}
          className={`absolute z-10 bg-transparent outline-none [-webkit-tap-highlight-color:transparent] [touch-action:manipulation] ${
            tool === "none" && !glassBroken ? "cursor-pointer" : "cursor-default"
          }`}
        />

        {/* IBM PC Mouse Port Indicator + Tooltip (Desktop) */}
        <span
          aria-hidden="true"
          style={{
            left: `calc(${PORT_NORM.x * 100}% - 8px)`,
            top: `calc(${PORT_NORM.y * 100}% - 8px)`,
            width: `calc(${PORT_NORM.w * 100}% + 16px)`,
            height: `calc(${PORT_NORM.h * 100}% + 16px)`,
          }}
          className="group hidden lg:block absolute z-10 pointer-events-auto"
        >
          <span
            className="absolute inset-[8px] bg-black/85 dark:bg-black/95"
            style={{
              clipPath: `polygon(${PORT_NORM.lean * 100}% 0, 100% 0, ${
                100 - PORT_NORM.lean * 100
              }% 100%, 0 100%)`,
            }}
          />
          {!plugged && (
            <span className="pointer-events-none absolute right-full top-1/2 mr-2 -translate-y-1/2 whitespace-nowrap rounded-md border border-black/10 dark:border-white/15 bg-background/95 px-2 py-1 font-sans text-[10px] font-medium text-foreground shadow-sm opacity-0 transition-opacity duration-150 group-hover:opacity-100">
              plug in mouse for a surprise
            </span>
          )}
        </span>
      </div>

      {/* Minimal Artisan Interactive Tool Pill Bar below Atlas */}
      <div className="mt-2 sm:mt-3 relative z-30 flex items-center justify-center gap-1.5 min-h-[44px]">
        <button
          ref={handBtnRef}
          type="button"
          onClick={handleToggleHand}
          onMouseEnter={playHover}
          aria-pressed={tool === "hand"}
          title={
            isTouchViewport
              ? "Dap up the cursor"
              : tool === "hand"
                ? "Restore cursor (Esc)"
                : "Use pixel hand cursor — hover CRT to dap up"
          }
          className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full border font-sans text-xs font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer ${
            tool === "hand"
              ? "border-foreground bg-foreground text-background shadow-sm"
              : "border-black/12 dark:border-white/12 bg-background/95 text-foreground/85 hover:text-foreground hover:border-black/25 dark:hover:border-white/25"
          }`}
        >
          <Hand className="size-3.5" aria-hidden="true" />
          <span>{tool === "hand" ? "Reset Hand" : "Hand"}</span>
        </button>

        {!isTouchViewport && (
          <button
            type="button"
            onClick={handleToggleMouse}
            onMouseEnter={playHover}
            aria-pressed={tool === "mouse"}
            title={
              tool === "mouse"
                ? "Restore cursor (Esc)"
                : "Use corded mouse — plug into the PC port"
            }
            className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full border font-sans text-xs font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer ${
              tool === "mouse"
                ? "border-foreground bg-foreground text-background shadow-sm"
                : "border-black/12 dark:border-white/12 bg-background/95 text-foreground/85 hover:text-foreground hover:border-black/25 dark:hover:border-white/25"
            }`}
          >
            <Mouse className="size-3.5" aria-hidden="true" />
            <span>
              {tool === "mouse" ? (plugged ? "Plugged In" : "Reset Mouse") : "Mouse"}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={handleReplay}
          onMouseEnter={playHover}
          aria-label="Replay swarm and reset CRT screen"
          title="Replay swarm / reset CRT"
          className="inline-flex items-center justify-center size-8 rounded-full border border-black/12 dark:border-white/12 bg-background/95 text-muted-foreground hover:text-foreground hover:border-black/25 dark:hover:border-white/25 transition-all duration-150 active:scale-[0.96] cursor-pointer"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default AtlasComputerStage;
