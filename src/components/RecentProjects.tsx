"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import { fullProjects } from "@/lib/data";
import { TechIcon } from "./TechIcon";
import { SectionHeader } from "./SectionHeader";
import { ProjectStatusBadge } from "./ProjectStatusBadge";
import { ProjectMedia } from "./ProjectMedia";
import { useUISound } from "@/context/SoundContext";
import { isDecemberSeason, SnowDriftCap } from "@/features/december-snow";
import { usePresentationMode } from "@/features/presentation-modes/context/PresentationModeContext";

const ProjectsIsland = dynamic(
  () => import("./ProjectsIsland").then((m) => m.ProjectsIsland),
  {
    ssr: false,
    loading: () => <div className="w-full aspect-[280/96]" aria-hidden="true" />,
  }
);
import {
  sectionContainerVariants,
  staggeredGridVariants,
  gridItemVariants,
} from "@/lib/motion";
import { PROJECT_CURSOR_LABELS } from "@/lib/cursorConfig";
import { CreativeSceneReveal, useCreativeMode } from "@/features/creative-mode";
import { VaderGutter } from "@/features/margin-easter-eggs";

export function RecentProjects() {
  const featuredProjects = fullProjects.slice(0, 4);
  const { playHover, playClick } = useUISound();
  const shouldReduceMotion = useReducedMotion();
  const { active: creativeActive, effectiveMotion } = useCreativeMode();
  const { mode } = usePresentationMode();
  const pathname = usePathname();
  const showSnow = isDecemberSeason() && mode === "default" && pathname === "/";

  return (
    <motion.section
      data-guide="projects"
      initial={shouldReduceMotion ? false : "hidden"}
      whileInView={shouldReduceMotion ? undefined : "visible"}
      viewport={{ once: true, amount: 0.15 }}
      variants={shouldReduceMotion ? undefined : sectionContainerVariants}
      className={`w-full space-y-3 select-none mb-0 ${creativeActive ? "pb-0" : "pb-3 sm:pb-4"}`}
      aria-label="Selected Projects"
    >
      {/* Section Header */}
      <SectionHeader
        label="SELECTED-PROJECTS"
        description="Selected software engineering, full-stack, and mobile applications."
        actionHref="/projects"
        actionLabel="all projects"
        className="mb-2 pb-2 border-b border-border-hairline/40"
      />

      {/* Projects Foundation Complex: Project grid rests atop floating mountain terrain */}
      <div className="relative">
        <motion.div
          variants={shouldReduceMotion ? undefined : staggeredGridVariants}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10"
        >
        {featuredProjects.map((project, idx) => (
          <motion.div
            key={project.slug}
            variants={shouldReduceMotion ? undefined : gridItemVariants}
            className="h-full"
          >
            <Link
              href={`/projects/${project.slug}`}
              prefetch={false}
              onMouseEnter={playHover}
              onClick={playClick}
              data-cursor-label={PROJECT_CURSOR_LABELS[project.slug] || "One of my full-stack projects."}
              className="cad-project-card group flex flex-col justify-between h-full cursor-pointer"
            >
              {showSnow && <SnowDriftCap variant="card" seed={idx} />}
              {/* CAD Drafting Reticles (Four corner L-brackets revealing on hover) */}
              <div className="cad-reticle cad-reticle--tl" />
              <div className="cad-reticle cad-reticle--tr" />
              <div className="cad-reticle cad-reticle--bl" />
              <div className="cad-reticle cad-reticle--br" />

              {/* Inner Project Container */}
              <div className="p-3 sm:p-3.5 flex flex-col justify-between flex-1 space-y-3">
                <div className="space-y-3">
                  {/* Cover Image Container (16:9 ratio with drafting reveal, hover preview, & pointer depth) */}
                  <ProjectMedia
                    src={project.image}
                    alt={project.title}
                    previewSrc={
                      project.designScreens && project.designScreens.length > 1
                        ? project.designScreens[1]
                        : project.gallery?.[0]
                    }
                    sizes="(max-width: 640px) 100vw, 50vw"
                    badge={
                      project.status && (
                        <ProjectStatusBadge
                          status={project.status}
                          size="sm"
                          className="bg-page/90 backdrop-blur-sm shadow-sm"
                        />
                      )
                    }
                  />

                  {/* Title, Category & Action Link */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-sans text-sm sm:text-[15px] font-semibold text-ink group-hover:text-brand transition-colors line-clamp-1">
                        {project.title}
                      </h3>
                      <ArrowUpRight className="w-4 h-4 text-muted-foreground/70 group-hover:text-ink transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 flex-shrink-0" />
                    </div>
                    <p className="font-sans text-xs sm:text-[13px] text-muted-foreground line-clamp-1">
                      {project.category}
                    </p>
                  </div>
                </div>

                {/* Primary Technologies (Clean Inline Technical Signature) */}
                <div className="flex items-center gap-x-3 gap-y-1 flex-wrap pt-0.5 text-xs font-mono text-muted-foreground/85 mt-auto">
                  {project.tags.slice(0, 3).map((tech) => (
                    <span key={tech} className="inline-flex items-center gap-1.5">
                      <TechIcon name={tech} className="w-3 h-3 text-muted-foreground/70 flex-shrink-0" />
                      <span>{tech}</span>
                    </span>
                  ))}
                  {project.tags.length > 3 && (
                    <span className="text-[11px] font-mono text-muted-foreground/50">
                      +{project.tags.length - 3}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
        </motion.div>

        {/* Floating Pixel Granite & Alpine Moss Island with drifting clouds (Creative Mode only) */}
        <CreativeSceneReveal>
          <ProjectsIsland paused={effectiveMotion === "off"} />
        </CreativeSceneReveal>

        {/* Interactive Darth Vader Lightsaber Easter Egg in the left 96px blueprint bay */}
        <VaderGutter />
      </div>
    </motion.section>
  );
}

export default RecentProjects;
