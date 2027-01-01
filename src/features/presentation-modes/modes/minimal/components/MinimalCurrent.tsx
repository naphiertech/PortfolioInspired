"use client";

import React from "react";
import { currentBuild } from "@/lib/data";
import { EDUCATION } from "@/lib/siteConfig";
import { LocationLink } from "@/components/LocationLink";
import { ClaudeSprite } from "@/features/claude-sprites";

/**
 * MinimalCurrent
 *
 * Editorial definition list capturing active milestones and focus:
 * - What Naphier is currently building
 * - Degree and academic study
 * - Geographic base of operations
 */
export function MinimalCurrent() {
  return (
    <section className="space-y-4 pt-8 pb-10 border-b border-zinc-200/80 dark:border-white/[0.08]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-serif italic text-lg sm:text-xl text-zinc-800 dark:text-[#dedad0] font-normal">
          Currently
        </h2>
        <ClaudeSprite id="astronaut" size={40} mobileSize={34} tone="muted" quipAlign="right" className="-my-2" />
      </div>

      <dl className="space-y-3 font-serif text-[15px] sm:text-[16px] text-zinc-700 dark:text-[#beb9ad] leading-relaxed">
        <div>
          <dt className="inline font-medium text-zinc-900 dark:text-[#eae6df]">Building:</dt>{" "}
          <dd className="inline">
            <a
              href="https://mkbridertrack.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-900 dark:text-[#dedad0] hover:text-zinc-700 hover:dark:text-[#eae6df] underline underline-offset-4 decoration-zinc-400/60 dark:decoration-zinc-600/60 hover:decoration-current"
            >
              {currentBuild.title}
            </a>{" "}
            — {currentBuild.description}
          </dd>
        </div>

        <div>
          <dt className="inline font-medium text-zinc-900 dark:text-[#eae6df]">Studying:</dt>{" "}
          <dd className="inline">
            {EDUCATION.degree} at {EDUCATION.institution} ({EDUCATION.period}).
          </dd>
        </div>

        <div>
          <dt className="inline font-medium text-zinc-900 dark:text-[#eae6df]">Based in:</dt>{" "}
          <dd className="inline">
            <LocationLink className="text-zinc-900 dark:text-[#dedad0] hover:text-zinc-700 hover:dark:text-[#eae6df] underline decoration-zinc-400/60 dark:decoration-zinc-600/60 hover:decoration-current" />
            .
          </dd>
        </div>
      </dl>
    </section>
  );
}

export default MinimalCurrent;
