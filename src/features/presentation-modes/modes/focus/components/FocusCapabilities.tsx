import React from "react";
import { Layers, Database, LayoutTemplate } from "lucide-react";
import { ClaudeSprite } from "@/features/claude-sprites";

interface CapabilityPillar {
  id: string;
  domain: string;
  icon: React.ComponentType<{ className?: string }>;
  items: string[];
}

const capabilityPillars: CapabilityPillar[] = [
  {
    id: "01",
    domain: "Full-Stack Web Apps",
    icon: Layers,
    items: [
      "Next.js 15, React 19, and TypeScript for fast, modern web applications",
      "Clear state management, document workflows, and offline synchronization",
      "Full type safety across UI components, server routes, and APIs",
    ],
  },
  {
    id: "02",
    domain: "Backend & Databases",
    icon: Database,
    items: [
      "PostgreSQL and Supabase with clean relational schema modeling",
      "Row-Level Security (RLS) policies and secure data access rules",
      "Offline-first browser storage using IndexedDB and Dexie.js",
    ],
  },
  {
    id: "03",
    domain: "UI & Performance",
    icon: LayoutTemplate,
    items: [
      "Component systems built with clean design tokens and Tailwind CSS",
      "Responsive layouts with support for both light and dark themes",
      "Fast load times, smooth micro-interactions, and accessible interfaces",
    ],
  },
];

export function FocusCapabilities() {
  return (
    <section aria-label="Core skills overview" className="w-full">
      {/* Section Index */}
      <div className="flex items-center justify-between gap-2 font-mono text-xs text-muted-foreground/80 select-none mb-3 sm:mb-3.5">
        <h2 className="tracking-wider font-medium font-mono text-xs">
          [ 01 // SKILLS ]
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-[10px] sm:text-[11px] uppercase tracking-widest text-muted-foreground/70">
            CORE AREAS
          </span>
          <ClaudeSprite id="astronaut" size={40} mobileSize={32} tone="muted" quipAlign="right" className="-my-2" />
        </div>
      </div>

      {/* --- DESKTOP 3-COLUMN / MOBILE CLEAN STACKED GROUPS --- */}
      <div className="flex flex-col md:grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border-divider">
        {capabilityPillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.id}
              className="py-4 md:py-4 px-0 md:px-5 first:pt-0 first:md:pl-0 last:pb-0 last:md:pr-0 flex flex-col justify-between min-w-0"
            >
              <div>
                {/* Domain Header */}
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground/80">
                    {pillar.id}.
                  </span>
                  <h3 className="flex items-center gap-2 font-sans font-semibold text-sm sm:text-base text-ink">
                    <Icon className="w-4 h-4 text-brand flex-shrink-0" aria-hidden="true" />
                    <span>{pillar.domain}</span>
                  </h3>
                </div>

                {/* Readable Bullet Items */}
                <ul className="mt-2.5 sm:mt-3 space-y-2">
                  {pillar.items.map((item, idx) => (
                    <li
                      key={idx}
                      className="text-[14px] sm:text-[14.5px] text-zinc-700 dark:text-zinc-300 font-sans leading-[1.6] flex items-start gap-2"
                    >
                      <span className="text-zinc-400 dark:text-zinc-500 font-mono text-xs select-none mt-0.5 flex-shrink-0">
                        •
                      </span>
                      <span className="min-w-0">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default FocusCapabilities;
