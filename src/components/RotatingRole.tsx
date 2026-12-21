"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Code2, Cpu, PenTool, Terminal } from "lucide-react";

const ROLE_ITEMS = [
  {
    key: "full-stack",
    chip: "full-stack",
    full: "Full-Stack Developer",
    Icon: Code2,
  },
  {
    key: "software",
    chip: "software",
    full: "Software Developer",
    Icon: Terminal,
  },
  {
    key: "ui-ux",
    chip: "UI/UX",
    full: "UI/UX Developer",
    Icon: PenTool,
  },
  {
    key: "systems",
    chip: "systems",
    full: "Systems Developer",
    Icon: Cpu,
  },
] as const;

const SWAP_INTERVAL_MS = 3200;
const SLOT_EASE = [0.22, 1, 0.36, 1] as const;

interface RotatingRoleProps {
  mode: "chip" | "title";
  chipVariant?: "standard" | "minimal";
  className?: string;
  onHover?: () => void;
  onCycle?: () => void;
}

/**
 * RotatingRole
 *
 * Tactile vertical slot-reel cycling honest, shipped developer roles
 * (full-stack → software → UI/UX → systems) with zero layout shift.
 * Pauses on hover/focus/hidden tab, cycles immediately on click,
 * and stays static under prefers-reduced-motion.
 */
export function RotatingRole({
  mode,
  chipVariant = "standard",
  className = "",
  onHover,
  onCycle,
}: RotatingRoleProps) {
  const shouldReduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);

  useEffect(() => {
    const handleVisibility = () => setIsTabHidden(document.hidden);
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    if (shouldReduceMotion || isPaused || isTabHidden) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % ROLE_ITEMS.length);
    }, SWAP_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [shouldReduceMotion, isPaused, isTabHidden, index]);

  const handleCycle = useCallback(() => {
    onCycle?.();
    setIndex((prev) => (prev + 1) % ROLE_ITEMS.length);
  }, [onCycle]);

  const active = ROLE_ITEMS[index];

  if (mode === "chip") {
    const surfaceClass =
      chipVariant === "minimal"
        ? "rounded-[4px] px-1.5 py-[0.5px] bg-zinc-100/85 dark:bg-white/[0.055] border border-zinc-200/90 dark:border-white/[0.11] text-zinc-900 dark:text-[#eeeae1] hover:bg-zinc-200/75 dark:hover:bg-white/[0.1] hover:border-zinc-400/70 dark:hover:border-white/[0.24] focus-visible:ring-zinc-500/40"
        : "rounded-[6px] px-[7px] py-[1px] bg-surface border border-border-hairline text-ink shadow-[0_1.5px_0_var(--border-hairline)] hover:border-ink/40 hover:bg-page dark:hover:bg-surface-hover hover:shadow-[0_2.5px_0_var(--border-hairline)] focus-visible:ring-ink/35";

    return (
      <button
        type="button"
        onClick={handleCycle}
        onMouseEnter={() => {
          setIsPaused(true);
          onHover?.();
        }}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        aria-label={`${active.full} — click to cycle role`}
        title="Click to cycle role"
        className={`group/chip inline-grid items-center justify-items-center overflow-hidden hover:-translate-y-[1.5px] hover:-rotate-[1deg] font-sans text-[12px] sm:text-[12.5px] font-medium leading-[1.3] align-baseline whitespace-nowrap cursor-pointer select-none transition-[transform,background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 ${surfaceClass} ${className}`}
      >
        {/* Widest label spacer prevents inline paragraph reflow during swaps */}
        <span
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 inline-flex items-center gap-1 pointer-events-none select-none"
        >
          <Code2 className="w-3 h-3 shrink-0" />
          <span>full-stack</span>
        </span>

        <span
          aria-hidden="true"
          aria-live="off"
          className="col-start-1 row-start-1 inline-grid items-center justify-items-center w-full overflow-hidden py-[0.08em] -my-[0.08em]"
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={active.key}
              initial={shouldReduceMotion ? false : { y: "110%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { y: "-110%", opacity: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.01 }
                  : { duration: 0.42, ease: SLOT_EASE }
              }
              className="col-start-1 row-start-1 inline-flex items-center gap-1 will-change-transform"
            >
              <active.Icon
                className="w-3 h-3 shrink-0 opacity-75 group-hover/chip:opacity-100 group-hover/chip:scale-110 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                aria-hidden="true"
              />
              <span>{active.chip}</span>
            </motion.span>
          </AnimatePresence>
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleCycle}
      onMouseEnter={() => {
        setIsPaused(true);
        onHover?.();
      }}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      aria-label={`${active.full} — click to cycle role`}
      title="Click to cycle role"
      className={`inline-grid items-baseline justify-items-start max-w-full p-0 border-0 bg-transparent text-left text-inherit font-[inherit] tracking-[inherit] leading-[inherit] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/35 rounded-sm ${className}`}
    >
      {/* Reserve widest title height & width to eliminate layout shift */}
      <span
        aria-hidden="true"
        className="invisible col-start-1 row-start-1 whitespace-nowrap pointer-events-none select-none"
      >
        Full-Stack Developer
      </span>

      <span
        aria-hidden="true"
        aria-live="off"
        className="col-start-1 row-start-1 inline-grid items-baseline justify-items-start w-full overflow-hidden pt-[0.04em] pb-[0.1em] -mt-[0.04em] -mb-[0.1em]"
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={active.key}
            initial={shouldReduceMotion ? false : { y: "105%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { y: "-105%", opacity: 0 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.01 }
                : { duration: 0.44, ease: SLOT_EASE }
            }
            className="col-start-1 row-start-1 whitespace-nowrap will-change-transform"
          >
            {active.full}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}

export default RotatingRole;
