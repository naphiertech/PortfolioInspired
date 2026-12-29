"use client";

import React from "react";
import Image from "next/image";
import { AUTHOR_INFO, AVAILABILITY, SOCIAL_PROFILES } from "@/lib/siteConfig";
import { CalBookingTrigger } from "@/components/CalBookingModal";
import { EditorialBio } from "@/components/EditorialBio";
import { RotatingRole } from "@/components/RotatingRole";
import { ClaudeSprite } from "@/features/claude-sprites";

/**
 * MinimalIntro
 *
 * Quiet, text-first introduction with Roman serif typography, understated avatar,
 * availability note, and simple text action links.
 */
export function MinimalIntro() {
  return (
    <section data-creative-note="hero" className="w-full space-y-6 pt-4 pb-10 border-b border-zinc-200/80 dark:border-white/[0.08]">
      {/* Avatar & Identity Row */}
      <div className="w-full flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div
            data-guide="avatar"
            className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border border-zinc-200 dark:border-white/[0.08] bg-zinc-100 dark:bg-[#141514] flex-shrink-0"
          >
            <Image
              src="/profile/ezgif-frame-001.png"
              alt={AUTHOR_INFO.name}
              fill
              sizes="64px"
              className="object-cover"
              style={{ objectPosition: "center 20%" }}
              priority
            />
          </div>

          <div className="min-w-0">
            <h1 data-guide="name" className="font-serif text-2xl sm:text-3xl font-normal text-zinc-900 dark:text-[#eae6df] tracking-tight">
              {AUTHOR_INFO.name}
            </h1>
            <p className="font-serif text-sm sm:text-base text-zinc-600 dark:text-[#9e998e] mt-0.5">
              <RotatingRole mode="title" />
            </p>
          </div>
        </div>
        <ClaudeSprite id="gardener" size={44} mobileSize={36} tone="muted" quipAlign="right" className="shrink-0" />
      </div>

      {/* Narrative Paragraphs with Inline Monochrome Skill Pills & AI Sticker Cluster */}
      <EditorialBio variant="minimal" />

      {/* Availability Status */}
      <div className="w-full flex items-center gap-2 font-mono text-xs sm:text-[13px] text-zinc-700 dark:text-[#a8a397] pt-1">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/90 dark:bg-emerald-400/80" />
        <a
          href={`mailto:${SOCIAL_PROFILES.email}?subject=Collaboration%20Inquiry`}
          className="hover:text-zinc-900 hover:dark:text-[#eae6df] transition-colors underline-offset-4 hover:underline"
        >
          {AVAILABILITY.label} ↗
        </a>
      </div>

      {/* Understated Action Links - Single row on desktop/tablet, clean wrapping without stranded separators on mobile */}
      <div data-guide="socials" className="w-full flex flex-wrap sm:flex-nowrap items-center gap-x-2 sm:gap-x-2.5 md:gap-x-3 gap-y-2 pt-2 text-xs sm:text-[13px] font-mono text-zinc-700 dark:text-[#a8a397]">
        <CalBookingTrigger
          data-cursor-label="Let's talk."
          className="whitespace-nowrap text-zinc-900 dark:text-[#dedad0] hover:text-zinc-700 hover:dark:text-[#eae6df] hover:underline underline-offset-4 flex-shrink-0"
        >
          Schedule a Call ↗
        </CalBookingTrigger>
        <span className="text-zinc-300 dark:text-white/[0.12] select-none hidden sm:inline flex-shrink-0" aria-hidden="true">
          /
        </span>
        <a
          href="/resume/naphier_awalie_resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="whitespace-nowrap text-zinc-900 dark:text-[#dedad0] hover:text-zinc-700 hover:dark:text-[#eae6df] hover:underline underline-offset-4 flex-shrink-0"
        >
          Résumé PDF ↗
        </a>
        <span className="text-zinc-300 dark:text-white/[0.12] select-none hidden sm:inline flex-shrink-0" aria-hidden="true">
          /
        </span>
        <a
          href={SOCIAL_PROFILES.github}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor-label="My code and projects."
          className="whitespace-nowrap hover:text-zinc-900 hover:dark:text-[#eae6df] hover:underline underline-offset-4 flex-shrink-0"
        >
          GitHub ↗
        </a>
        <span className="text-zinc-300 dark:text-white/[0.12] select-none hidden sm:inline flex-shrink-0" aria-hidden="true">
          /
        </span>
        <a
          href={SOCIAL_PROFILES.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor-label="My professional profile."
          className="whitespace-nowrap hover:text-zinc-900 hover:dark:text-[#eae6df] hover:underline underline-offset-4 flex-shrink-0"
        >
          LinkedIn ↗
        </a>
        <span className="text-zinc-300 dark:text-white/[0.12] select-none hidden sm:inline flex-shrink-0" aria-hidden="true">
          /
        </span>
        <a
          href={`mailto:${SOCIAL_PROFILES.email}`}
          data-cursor-label="Send me an email."
          className="whitespace-nowrap hover:text-zinc-900 hover:dark:text-[#eae6df] hover:underline underline-offset-4 flex-shrink-0"
        >
          Email ↗
        </a>
      </div>
    </section>
  );
}

export default MinimalIntro;
