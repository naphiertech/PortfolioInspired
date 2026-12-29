"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { isNewYearSeason } from "./isNewYearSeason";
import {
  DARK_PALETTES,
  LIGHT_PALETTES,
  createStaticConstellation,
  createWorld,
  stepWorld,
  type FireworkParticle,
  type FireworksWorld,
} from "./fireworksEngine";

function snapToGrid(value: number, step: number): number {
  return Math.round(value / step) * step;
}

/**
 * NewYearFireworksCanvas
 *
 * True background (`z-0`, `pointer-events-none`) pixel-art pyrotechnics layer
 * rendered in Standard (`default`) mode during the New Year window (Dec 29 – Jan 3).
 *
 * - Launches are weighted to the open left/right blueprint sky margins on desktop
 *   so the centered 760px reading column remains crisp and unobstructed.
 * - Adapts palettes cleanly for Dark (#141416) and Light (#fafafa) themes.
 * - Renders a calm static pixel constellation under `prefers-reduced-motion`,
 *   throttles to ~20fps under `data-perf="low"`, and pauses when the tab is hidden.
 */
export function NewYearFireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const isDarkRef = useRef(resolvedTheme === "dark");
  const redrawRef = useRef<(() => void) | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    isDarkRef.current = resolvedTheme === "dark";
    redrawRef.current?.();
  }, [resolvedTheme]);

  useEffect(() => {
    if (!isNewYearSeason()) return;
    if (typeof window === "undefined") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isLowPerf = () => document.documentElement.dataset.perf === "low";
    const isMotionStopped = () =>
      reducedMotionQuery.matches || document.visibilityState === "hidden";

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const world: FireworksWorld = createWorld(width, height);
    let staticParticles: FireworkParticle[] = createStaticConstellation(width, height);
    let rafId: number | null = null;
    let lastTime = performance.now();
    let lastDrawTime = 0;

    const drawParticle = (p: FireworkParticle, isDark: boolean) => {
      const palettes = isDark ? DARK_PALETTES : LIGHT_PALETTES;
      const palette = palettes[p.paletteIndex % palettes.length];
      const progress = Math.min(1, p.age / p.maxAge);

      // Smooth fade-out curve with pixel twinkle in the final 38% of lifetime
      let alpha = p.baseAlpha * (1 - progress * progress);
      if (!isDark) {
        alpha *= 0.72;
      }
      if (progress > 0.62 && p.twinkleRate > 0) {
        const flicker = Math.sin(p.age * p.twinkleRate + p.twinklePhase);
        if (flicker < -0.25) return;
        alpha *= 0.65 + 0.35 * flicker;
      }
      if (alpha <= 0.02) return;

      const color =
        progress > 0.78
          ? palette.ember
          : p.colorSlot === "core"
          ? palette.core
          : p.colorSlot === "primary"
          ? palette.primary
          : p.colorSlot === "secondary"
          ? palette.secondary
          : palette.ember;

      const step = Math.max(2, p.size);

      // Pixel trail segments (descending opacity & tapered size for sweeping firework arcs)
      for (let t = 0; t < p.trail.length; t++) {
        const ratio = (t + 1) / (p.trail.length + 1);
        const trailAlpha = alpha * ratio * ratio * 0.62;
        if (trailAlpha <= 0.02) continue;
        const pt = p.trail[t];
        const ts = ratio > 0.55 ? Math.max(2, p.size - 1) : Math.max(1, p.size - 2);
        ctx.globalAlpha = trailAlpha;
        ctx.fillStyle = progress > 0.55 ? palette.ember : palette.secondary;
        ctx.fillRect(snapToGrid(pt.x, 2), snapToGrid(pt.y, 2), ts, ts);
      }

      const sx = snapToGrid(p.x, 2);
      const sy = snapToGrid(p.y, 2);

      // Subtle 1-pixel retro crosshair bloom on fresh bright sparks (dark mode only, zero shadowBlur cost)
      if (isDark && progress < 0.38 && p.size >= 3) {
        ctx.globalAlpha = alpha * 0.24;
        ctx.fillStyle = palette.primary;
        ctx.fillRect(sx - step, sy, step, step);
        ctx.fillRect(sx + step, sy, step, step);
        ctx.fillRect(sx, sy - step, step, step);
        ctx.fillRect(sx, sy + step, step, step);
      }

      // Main crisp pixel spark
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(sx, sy, p.size, p.size);
    };

    const renderFrame = (useStatic: boolean) => {
      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingEnabled = false;
      const isDark = isDarkRef.current;
      const palettes = isDark ? DARK_PALETTES : LIGHT_PALETTES;

      if (useStatic) {
        for (let i = 0; i < staticParticles.length; i++) {
          drawParticle(staticParticles[i], isDark);
        }
        ctx.globalAlpha = 1;
        return;
      }

      // Draw ascending pixel rockets & spark tails
      for (let i = 0; i < world.rockets.length; i++) {
        const r = world.rockets[i];
        const palette = palettes[r.paletteIndex % palettes.length];
        const rocketAlpha = (r.inGutter ? 0.85 : 0.48) * (isDark ? 1 : 0.72);

        for (let t = 0; t < r.trail.length; t++) {
          const ratio = (t + 1) / (r.trail.length + 1);
          const pt = r.trail[t];
          ctx.globalAlpha = rocketAlpha * ratio * 0.5;
          ctx.fillStyle = palette.secondary;
          ctx.fillRect(snapToGrid(pt.x, 2), snapToGrid(pt.y, 2), 2, 2);
        }

        ctx.globalAlpha = rocketAlpha;
        ctx.fillStyle = palette.core;
        ctx.fillRect(snapToGrid(r.x, 2), snapToGrid(r.y, 2), r.pixelSize, r.pixelSize);
      }

      // Draw crisp pixel ignition flashes
      for (let i = 0; i < world.flashes.length; i++) {
        const f = world.flashes[i];
        const palette = palettes[f.paletteIndex % palettes.length];
        const t = Math.min(1, f.age / f.maxAge);
        const flashAlpha = f.baseAlpha * (1 - t) * (isDark ? 1 : 0.65);
        if (flashAlpha <= 0.02) continue;
        const fx = snapToGrid(f.x, 2);
        const fy = snapToGrid(f.y, 2);
        const arm = Math.max(4, Math.round(f.radius * (0.45 + 0.55 * t)));
        ctx.globalAlpha = flashAlpha * 0.5;
        ctx.fillStyle = palette.primary;
        ctx.fillRect(fx - arm, fy - 1, arm * 2 + 2, 2);
        ctx.fillRect(fx - 1, fy - arm, 2, arm * 2 + 2);
        ctx.globalAlpha = flashAlpha;
        ctx.fillStyle = palette.core;
        ctx.fillRect(fx - 2, fy - 2, 4, 4);
      }

      // Draw burst particles
      for (let i = 0; i < world.particles.length; i++) {
        drawParticle(world.particles[i], isDark);
      }

      ctx.globalAlpha = 1;
    };

    redrawRef.current = () => renderFrame(reducedMotionQuery.matches);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      world.width = width;
      world.height = height;
      staticParticles = createStaticConstellation(width, height);
    };

    const tick = (now: number) => {
      rafId = null;
      if (isMotionStopped()) {
        if (reducedMotionQuery.matches && document.visibilityState !== "hidden") {
          renderFrame(true);
        }
        return;
      }

      const lowPerf = isLowPerf();
      if (lowPerf && now - lastDrawTime < 48) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      lastDrawTime = now;

      const dt = (now - lastTime) / 1000;
      lastTime = now;

      stepWorld(world, dt, lowPerf);
      renderFrame(false);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (isMotionStopped()) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (reducedMotionQuery.matches && document.visibilityState !== "hidden") {
          renderFrame(true);
        }
        return;
      }

      if (rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resize();
    startLoop();
    setVisible(true);

    const onResize = () => {
      resize();
      renderFrame(reducedMotionQuery.matches);
    };

    const onVisibilityOrMotionChange = () => {
      startLoop();
    };

    const perfObserver = new MutationObserver(() => {
      renderFrame(reducedMotionQuery.matches);
    });
    perfObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-perf"],
    });

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityOrMotionChange);
    reducedMotionQuery.addEventListener("change", onVisibilityOrMotionChange);

    return () => {
      redrawRef.current = null;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      perfObserver.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityOrMotionChange);
      reducedMotionQuery.removeEventListener("change", onVisibilityOrMotionChange);
    };
  }, []);

  if (!isNewYearSeason()) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden select-none transition-opacity duration-[400ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />
    </div>
  );
}

export default NewYearFireworksCanvas;
