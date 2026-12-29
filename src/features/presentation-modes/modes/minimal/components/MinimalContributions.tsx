"use client";

import React, { useEffect, useRef, useState } from "react";
import { GITHUB_USERNAME, SOCIAL_PROFILES } from "@/lib/siteConfig";
import { useTheme } from "@/components/ThemeProvider";
import {
  CALENDAR_CELL_INK_VARS,
  CONTRIBUTION_COUNTS_CELL_GAP,
  CONTRIBUTION_COUNTS_CELL_SIZE,
  type ContributionData,
  fetchCombinedContributions,
  formatContributionCellCount,
} from "@/lib/githubContributions";

const CELL_SIZE = 9;
const CELL_GAP = 2;

/**
 * MinimalContributions
 *
 * Quiet, restrained GitHub contribution calendar for Minimal Mode:
 * - Roman serif heading
 * - Understated total contribution counter in mono metadata
 * - Clean, non-distracting monochrome heatmap cells
 * - Direct external profile link
 */
export function MinimalContributions() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const [data, setData] = useState<ContributionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showCounts, setShowCounts] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showCounts) return;
    const raf = requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [showCounts]);

  useEffect(() => {
    let isMounted = true;

    async function fetchContributions() {
      try {
        const combined = await fetchCombinedContributions();
        if (isMounted) {
          if (combined) {
            setData(combined);
          } else {
            setError(true);
          }
          setLoading(false);
        }
      } catch {
        if (isMounted) {
          setError(true);
          setLoading(false);
        }
      }
    }

    fetchContributions();

    return () => {
      isMounted = false;
    };
  }, []);

  if (error) {
    return (
      <section className="space-y-4 pt-8 pb-10 border-b border-zinc-200/80 dark:border-white/[0.08]">
        <h2 className="font-serif italic text-lg sm:text-xl text-zinc-800 dark:text-[#dedad0] font-normal">
          GitHub Contributions
        </h2>
        <p className="font-serif text-[15px] text-zinc-700 dark:text-[#beb9ad]">
          <a
            href={SOCIAL_PROFILES.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-900 dark:text-[#dedad0] hover:text-zinc-700 hover:dark:text-[#eae6df] hover:underline underline-offset-4"
          >
            View contributions on GitHub ↗
          </a>
        </p>
      </section>
    );
  }

  if (loading || !data) {
    return (
      <section className="space-y-4 pt-8 pb-10 border-b border-zinc-200/80 dark:border-white/[0.08] animate-pulse motion-reduce:animate-none">
        <h2 className="font-serif italic text-lg sm:text-xl text-zinc-800 dark:text-[#dedad0] font-normal">
          GitHub Contributions
        </h2>
        <div className="h-4 w-36 bg-zinc-200 dark:bg-white/[0.06] rounded" />
        <div className="h-20 w-full bg-zinc-100 dark:bg-white/[0.03] rounded border border-zinc-200/80 dark:border-white/[0.08]" />
      </section>
    );
  }

  const columnCount = data.weeks.length;
  const cellSize = showCounts ? CONTRIBUTION_COUNTS_CELL_SIZE : CELL_SIZE;
  const cellGap = showCounts ? CONTRIBUTION_COUNTS_CELL_GAP : CELL_GAP;

  return (
    <section data-creative-note="activity" className="space-y-4 pt-8 pb-10 border-b border-zinc-200/80 dark:border-white/[0.08]">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5 sm:gap-3">
        <h2 className="font-serif italic text-lg sm:text-xl text-zinc-800 dark:text-[#dedad0] font-normal">
          GitHub Contributions
        </h2>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="font-mono text-xs sm:text-[13px] text-zinc-600 dark:text-[#a09a8e]">
            {data.total.toLocaleString()} contributions{data.year ? ` in ${data.year}` : ""}
          </span>
          <span className="font-mono text-[11px] text-zinc-500 dark:text-[#7f7a70]">
            {data.username.includes("+") ? "(@naphiertech + @bagatata05)" : `(@${data.username})`}
          </span>
        </div>
      </div>

      {/* Contribution Calendar Grid without scrollbar */}
      <div
        ref={scrollRef}
        className="w-full max-w-full min-w-0 overflow-x-auto overscroll-x-contain scrollbar-hide [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden select-none pb-1"
        tabIndex={0}
        role="region"
        aria-label="GitHub contribution calendar, scroll horizontally to see all months"
      >
        <div className="inline-block min-w-max">
          {/* Month Header */}
          <div className="relative h-4 mb-2 font-mono text-[11px] text-zinc-600 dark:text-[#a09a8e]">
            {data.months.map((m, idx) => {
              const leftPos = m.weekIndex * (cellSize + cellGap);
              return (
                <span
                  key={`${m.name}-${idx}`}
                  className="absolute"
                  style={{ left: `${leftPos}px` }}
                >
                  {m.name}
                </span>
              );
            })}
          </div>

          {/* 7-Row Minimalist Grid */}
          <div
            className="grid grid-flow-col"
            style={{
              gridTemplateColumns: `repeat(${columnCount}, ${cellSize}px)`,
              gridTemplateRows: `repeat(7, ${cellSize}px)`,
              gap: cellGap,
            }}
          >
            {data.weeks.map((week, weekIdx) =>
              week.days.map((day, dayIdx) => {
                if (!day) {
                  return (
                    <div
                      key={`empty-${weekIdx}-${dayIdx}`}
                      className="w-full h-full rounded-[1.5px] opacity-0"
                    />
                  );
                }

                const safeLevel = Math.max(0, Math.min(4, day.level));
                const countLabel = showCounts
                  ? formatContributionCellCount(day.count)
                  : null;

                let levelStyle: React.CSSProperties = {};
                if (safeLevel === 0) {
                  levelStyle = {
                    backgroundColor: isDark ? "#222222" : "#eeeeee",
                  };
                } else if (safeLevel === 1) {
                  levelStyle = { backgroundColor: isDark ? "#404040" : "#cccccc" };
                } else if (safeLevel === 2) {
                  levelStyle = { backgroundColor: isDark ? "#696969" : "#999999" };
                } else if (safeLevel === 3) {
                  levelStyle = { backgroundColor: isDark ? "#a0a0a0" : "#666666" };
                } else if (safeLevel === 4) {
                  levelStyle = { backgroundColor: isDark ? "#eeeeee" : "#242424" };
                }

                if (countLabel) {
                  levelStyle.color = CALENDAR_CELL_INK_VARS[safeLevel];
                }

                return (
                  <div
                    key={day.date}
                    className={`w-full h-full ${
                      showCounts
                        ? "rounded-[2.5px] flex items-center justify-center transition-transform duration-100 hover:scale-110"
                        : "rounded-[1.5px]"
                    }`}
                    style={levelStyle}
                    title={day.tooltip}
                  >
                    {countLabel && (
                      <span
                        aria-hidden="true"
                        className={`font-mono leading-none font-semibold tabular-nums tracking-[-0.04em] pointer-events-none select-none ${
                          countLabel.length >= 3 ? "text-[7.5px]" : "text-[8.5px]"
                        }`}
                      >
                        {countLabel}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* GitHub Profile Link & Counts Toggle */}
      <div className="flex items-center justify-between gap-3 text-xs sm:text-[13px] font-mono text-zinc-600 dark:text-[#a09a8e] pt-1">
        <a
          href={SOCIAL_PROFILES.github}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1 hover:text-zinc-900 hover:dark:text-[#eae6df] hover:underline underline-offset-4 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4"
        >
          github.com/{GITHUB_USERNAME}<span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none">↗</span>
        </a>

        <button
          type="button"
          onClick={() => setShowCounts((prev) => !prev)}
          aria-pressed={showCounts}
          title={showCounts ? "Switch back to compact heatmap" : "Show commit counts inside cells"}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] border font-mono text-[11px] leading-tight transition-colors cursor-pointer select-none ${
            showCounts
              ? "bg-zinc-900 text-zinc-50 border-zinc-900 dark:bg-[#eae6df] dark:text-[#111211] dark:border-[#eae6df]"
              : "bg-zinc-100/75 text-zinc-600 border-zinc-200/90 hover:text-zinc-900 hover:border-zinc-400/70 dark:bg-white/[0.04] dark:text-[#a09a8e] dark:border-white/[0.11] dark:hover:text-[#eae6df] dark:hover:border-white/[0.24]"
          }`}
        >
          <span aria-hidden="true">#</span>
          <span>Counts</span>
        </button>
      </div>
    </section>
  );
}

export default MinimalContributions;
