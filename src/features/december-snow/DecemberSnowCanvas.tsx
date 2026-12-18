"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { isDecemberSeason } from "./isDecemberSeason";

interface Snowflake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  alpha: number;
  paletteIndex: number;
}

const LIGHT_PALETTE = ["#7c98bc", "#96b0cf", "#b3c7df"] as const;
const DARK_PALETTE = ["#f8fafc", "#dce8f5", "#b8cde2"] as const;

function createFlake(width: number, height: number, scatterY: boolean): Snowflake {
  const sizeRoll = Math.random();
  const size = sizeRoll < 0.45 ? 3 : sizeRoll < 0.85 ? 4 : 5;
  return {
    x: Math.random() * width,
    y: scatterY ? Math.random() * height : -size - Math.random() * 24,
    size,
    speedY: 18 + Math.random() * 26 + size * 2.5,
    driftAmp: 6 + Math.random() * 14,
    driftFreq: 0.45 + Math.random() * 0.75,
    phase: Math.random() * Math.PI * 2,
    alpha: size === 3 ? 0.62 : size === 4 ? 0.76 : 0.88,
    paletteIndex: Math.floor(Math.random() * 3),
  };
}

/**
 * DecemberSnowCanvas
 *
 * Lightweight fixed full-viewport pixel-square snowfall overlay rendered
 * during December on the Standard homepage. Uses cool ice-slate tints in
 * Light mode and crisp snow-white tints in Dark mode. Renders a gentle static
 * sprinkle under `prefers-reduced-motion` and throttles frame rate under
 * `data-perf="low"`, pausing completely only on hidden tabs.
 */
export function DecemberSnowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const isDarkRef = useRef(resolvedTheme === "dark");
  const drawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isDarkRef.current = resolvedTheme === "dark";
    drawRef.current?.();
  }, [resolvedTheme]);

  useEffect(() => {
    if (!isDecemberSeason()) return;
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
    let flakes: Snowflake[] = [];
    let rafId: number | null = null;
    let lastTime = performance.now();
    let lastDrawTime = 0;
    let elapsed = 0;

    const targetCount = () => {
      const mobile = width < 640;
      if (isLowPerf()) return mobile ? 14 : 24;
      return mobile ? 24 : 52;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = targetCount();
      if (flakes.length === 0) {
        flakes = Array.from({ length: count }, () => createFlake(width, height, true));
      } else if (flakes.length < count) {
        while (flakes.length < count) {
          flakes.push(createFlake(width, height, true));
        }
      } else if (flakes.length > count) {
        flakes = flakes.slice(0, count);
      }
    };

    const drawCurrentFlakes = () => {
      ctx.clearRect(0, 0, width, height);
      const palette = isDarkRef.current ? DARK_PALETTE : LIGHT_PALETTE;
      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i];
        ctx.globalAlpha = flake.alpha;
        ctx.fillStyle = palette[flake.paletteIndex];
        ctx.fillRect(Math.round(flake.x), Math.round(flake.y), flake.size, flake.size);
      }
      ctx.globalAlpha = 1;
    };
    drawRef.current = drawCurrentFlakes;

    const tick = (now: number) => {
      rafId = null;
      if (isMotionStopped()) {
        if (reducedMotionQuery.matches && document.visibilityState !== "hidden") {
          drawCurrentFlakes();
        }
        return;
      }

      // Under low-perf tier, cap updates to ~20fps instead of hiding snow
      if (isLowPerf() && now - lastDrawTime < 48) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      lastDrawTime = now;

      const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i];
        flake.y += flake.speedY * dt;
        const swayX = Math.sin(elapsed * flake.driftFreq + flake.phase) * flake.driftAmp * dt;
        flake.x += swayX;

        if (flake.y > height + flake.size) {
          flakes[i] = createFlake(width, height, false);
          continue;
        }
        if (flake.x < -flake.size) {
          flake.x = width + flake.size;
        } else if (flake.x > width + flake.size) {
          flake.x = -flake.size;
        }
      }

      drawCurrentFlakes();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (isMotionStopped()) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (reducedMotionQuery.matches && document.visibilityState !== "hidden") {
          drawCurrentFlakes();
        }
        return;
      }
      drawCurrentFlakes();
      if (rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resize();
    startLoop();

    const onResize = () => {
      resize();
      drawCurrentFlakes();
    };

    const onVisibilityOrMotionChange = () => {
      startLoop();
    };

    const perfObserver = new MutationObserver(() => {
      resize();
      drawCurrentFlakes();
    });
    perfObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-perf"],
    });

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityOrMotionChange);
    reducedMotionQuery.addEventListener("change", onVisibilityOrMotionChange);

    return () => {
      drawRef.current = null;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      perfObserver.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityOrMotionChange);
      reducedMotionQuery.removeEventListener("change", onVisibilityOrMotionChange);
    };
  }, []);

  if (!isDecemberSeason()) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[35]"
    />
  );
}

export default DecemberSnowCanvas;
