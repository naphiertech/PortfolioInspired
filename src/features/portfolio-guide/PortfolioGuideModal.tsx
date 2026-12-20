"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Gamepad2,
  Headphones,
  HelpCircle,
  LayoutTemplate,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  preloadAllModeLayouts,
  usePresentationMode,
} from "@/features/presentation-modes/context/PresentationModeContext";
import { PRESENTATION_MODES } from "@/features/presentation-modes/types/config";
import type { PresentationMode } from "@/features/presentation-modes/types/presentation";
import { useCreativeMode } from "@/features/creative-mode";
import { useUISound } from "@/context/SoundContext";
import { useScrollLock } from "@/lib/scrollLock";

export const PORTFOLIO_GUIDE_STORAGE_KEY = "naphier_portfolio_guide_seen_v1";

const MODE_ORDER: PresentationMode[] = ["default", "focus", "minimal", "agent"];

/**
 * PortfolioGuideModal
 *
 * Monochrome editorial "Field Guide" welcome note modal that auto-opens once
 * for first-time visitors, stays re-openable via a subtle floating `?` button
 * across all presentation modes, and provides one-click access to layout
 * switching, drawers, Creative Mode, AI companion, and cursor tour replay.
 */
export function PortfolioGuideModal() {
  const pathname = usePathname();
  const { mode, setMode } = usePresentationMode();
  const { active: creativeActive, setEnabled: setCreativeEnabled, setPanelOpen: setCreativePanelOpen } =
    useCreativeMode();
  const { playOpen, playClose, playClick, playHover } = useUISound();
  const shouldReduceMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isArtisanSidebarOpen, setIsArtisanSidebarOpen] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const openedManuallyRef = useRef(false);
  const actionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isFocus = mode === "focus";
  const isArtisan = mode === "agent" || pathname === "/artisan";
  const isTourEligibleRoute = pathname === "/" || pathname === "/artisan";

  useScrollLock(isOpen);

  useEffect(() => {
    setMounted(true);
    return () => {
      if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    };
  }, []);

  const markSeenAndEmitClosed = useCallback(() => {
    try {
      localStorage.setItem(PORTFOLIO_GUIDE_STORAGE_KEY, "true");
    } catch {
      // Ignore storage errors in restricted contexts
    }
    if (typeof document !== "undefined") {
      delete document.body.dataset.portfolioGuideOpen;
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("portfolio:guide-closed"));
    }
  }, []);

  const closeGuide = useCallback(
    (restoreFocus = false) => {
      playClose();
      setIsOpen(false);
      markSeenAndEmitClosed();
      if (restoreFocus && openedManuallyRef.current) {
        requestAnimationFrame(() => {
          triggerRef.current?.focus({ preventScroll: true });
        });
      }
      openedManuallyRef.current = false;
    },
    [playClose, markSeenAndEmitClosed]
  );

  const openGuide = useCallback(
    (manual: boolean) => {
      openedManuallyRef.current = manual;
      preloadAllModeLayouts();
      if (typeof document !== "undefined") {
        document.body.dataset.portfolioGuideOpen = "true";
      }
      if (manual) {
        playOpen();
      }
      setIsOpen(true);
    },
    [playOpen]
  );

  // Auto-open once for first-time visitors on "/" or "/artisan"
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isTourEligibleRoute) return;

    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get("tour") === "true") return;

    let alreadySeen = false;
    try {
      alreadySeen = localStorage.getItem(PORTFOLIO_GUIDE_STORAGE_KEY) === "true";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) return;

    const timer = setTimeout(() => {
      openGuide(false);
    }, 850);

    return () => clearTimeout(timer);
  }, [isTourEligibleRoute, openGuide]);

  // Allow programmatic opening via custom event
  useEffect(() => {
    const handleOpenEvent = () => openGuide(true);
    window.addEventListener("portfolio:open-guide", handleOpenEvent);
    return () => window.removeEventListener("portfolio:open-guide", handleOpenEvent);
  }, [openGuide]);

  // Keep the bottom-left trigger clear of Artisan's docked sidebar theme toggle on xl+.
  useEffect(() => {
    setIsArtisanSidebarOpen(document.body.dataset.artisanSidebarOpen === "true");
    const handleSidebarState = (event: Event) => {
      const detail = (event as CustomEvent<{ open?: boolean }>).detail;
      setIsArtisanSidebarOpen(Boolean(detail?.open));
    };
    window.addEventListener("artisan-sidebar-state", handleSidebarState);
    return () => window.removeEventListener("artisan-sidebar-state", handleSidebarState);
  }, []);

  // Sync body dataset & clean up if unmounted while open
  useEffect(() => {
    if (!isOpen) return;
    document.body.dataset.portfolioGuideOpen = "true";
    return () => {
      delete document.body.dataset.portfolioGuideOpen;
    };
  }, [isOpen]);

  // Focus dialog & handle Escape + Tab trap while open
  useEffect(() => {
    if (!isOpen) return;

    requestAnimationFrame(() => {
      dialogRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeGuide(true);
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex="0"]'
          )
        ).filter((el) => el.getClientRects().length > 0);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (
          !dialogRef.current.contains(document.activeElement) ||
          document.activeElement === dialogRef.current
        ) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    return () => document.removeEventListener("keydown", handleKeyDown, true);
  }, [isOpen, closeGuide]);

  const handleSelectMode = (targetMode: PresentationMode) => {
    if (!PRESENTATION_MODES[targetMode]?.isAvailable) return;
    playClick();
    closeGuide(false);
    if (targetMode !== mode) {
      setMode(targetMode);
    }
  };

  const handleOpenDrawer = (drawer: "music" | "resources") => {
    playClick();
    closeGuide(false);
    if (actionTimerRef.current) clearTimeout(actionTimerRef.current);

    if (mode === "minimal") {
      setMode("default");
      actionTimerRef.current = setTimeout(() => {
        window.dispatchEvent(
          new CustomEvent("portfolio:open-drawer", { detail: { drawer } })
        );
      }, 240);
      return;
    }

    window.dispatchEvent(
      new CustomEvent("portfolio:open-drawer", { detail: { drawer } })
    );
  };

  const handleOpenCreativeMode = () => {
    playClick();
    closeGuide(false);
    if (actionTimerRef.current) clearTimeout(actionTimerRef.current);

    if (mode === "minimal" || mode === "agent" || pathname === "/artisan") {
      setMode("default");
      actionTimerRef.current = setTimeout(() => {
        setCreativeEnabled(true);
        setCreativePanelOpen(true);
      }, 220);
      return;
    }

    setCreativeEnabled(true);
    setCreativePanelOpen(true);
  };

  const handleOpenChat = () => {
    playClick();
    closeGuide(false);
    if (actionTimerRef.current) clearTimeout(actionTimerRef.current);

    if (mode === "minimal" && !creativeActive) {
      setMode("default");
      actionTimerRef.current = setTimeout(() => {
        window.dispatchEvent(new CustomEvent("portfolio:open-chat"));
      }, 240);
      return;
    }

    window.dispatchEvent(new CustomEvent("portfolio:open-chat"));
  };

  const handleReplayTour = () => {
    playClick();
    closeGuide(false);
    if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    actionTimerRef.current = setTimeout(() => {
      window.dispatchEvent(new CustomEvent("replay-tour-guide"));
    }, 180);
  };

  const triggerPositionClass = isArtisan
    ? "bottom-16 left-4 sm:bottom-5 sm:left-6"
    : isFocus
      ? "bottom-4 left-3.5 sm:bottom-7 sm:left-8"
      : mode === "minimal"
        ? "bottom-5 left-4 sm:bottom-7 sm:left-8"
        : "bottom-[74px] left-3.5 sm:bottom-7 sm:left-8";

  return (
    <>
      {/* Subtle floating monochrome tactile re-open button */}
      <div
        className={`fixed z-[45] transition-transform duration-[340ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${triggerPositionClass} ${
          isArtisan && isArtisanSidebarOpen ? "xl:translate-x-[260px]" : ""
        }`}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={() => openGuide(true)}
          onMouseEnter={playHover}
          aria-label="Open portfolio field guide"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          title="Portfolio guide"
          data-cursor-label="Quick portfolio guide."
          className="tactile-btn !w-9 !h-9 !p-0 !rounded-[8px] flex items-center justify-center text-muted-foreground hover:text-ink cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
        >
          <HelpCircle className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Portaled Monochrome Editorial Field Guide Modal */}
      {mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                key="portfolio-guide-backdrop"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, transition: { duration: 0.15 } }
                }
                transition={{ duration: 0.2 }}
                onClick={() => closeGuide(true)}
                className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/45 dark:bg-black/65 backdrop-blur-sm select-none"
              >
                <motion.div
                  ref={dialogRef}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="portfolio-guide-title"
                  tabIndex={-1}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, scale: 0.96, y: 8 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          scale: 0.97,
                          y: 4,
                          transition: { duration: 0.15, ease: [0.22, 1, 0.36, 1] },
                        }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.22,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-[468px] max-h-[85dvh] overflow-y-auto rounded-xl bg-page border border-border-hairline shadow-2xl p-5 sm:p-6 text-ink outline-none"
                >
                  {/* CAD Corner Hairline Reticles */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-ink/35"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-ink/35"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-ink/35"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-ink/35"
                  />

                  {/* Top Note Header */}
                  <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-dashed border-border-hairline">
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground/75">
                        FIELD GUIDE // 4 LAYOUTS · TOOLS · EASTER EGGS
                      </div>
                      <p className="font-hand text-[19px] leading-none text-muted-foreground mt-2">
                        A quick note before you wander —
                      </p>
                      <h2
                        id="portfolio-guide-title"
                        className="font-display text-xl sm:text-[22px] font-bold tracking-tight text-ink mt-1"
                      >
                        Explore the Portfolio
                      </h2>
                      <p className="font-sans text-xs sm:text-[13px] text-muted-foreground leading-relaxed mt-1">
                        Switch layouts anytime, open side tools, customize the canvas, or hunt hidden interactive artifacts.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => closeGuide(true)}
                      onMouseEnter={playHover}
                      aria-label="Close field guide"
                      className="tactile-btn !w-7 !h-7 !p-0 !rounded-[6px] shrink-0 text-muted-foreground hover:text-ink cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Interactive Guide Rows */}
                  <div className="divide-y divide-border-hairline/70">
                    {/* 1. Switch Page Layouts */}
                    <div className="py-3 space-y-2">
                      <div className="flex items-start gap-2.5">
                        <LayoutTemplate
                          className="w-4 h-4 text-ink/80 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-sans text-xs sm:text-[13px] font-semibold text-ink">
                              Switch Page Layouts
                            </span>
                            <span className="font-mono text-[10px] text-muted-foreground/70">
                              4 views
                            </span>
                          </div>
                          <p className="font-sans text-[11.5px] text-muted-foreground mt-0.5">
                            Jump between 4 distinct portfolio experiences anytime.
                          </p>
                        </div>
                      </div>

                      <div className="pl-[26px] flex flex-wrap gap-1.5">
                        {MODE_ORDER.map((modeId) => {
                          const cfg = PRESENTATION_MODES[modeId];
                          const isSelected = mode === modeId;
                          return (
                            <button
                              key={modeId}
                              type="button"
                              onClick={() => handleSelectMode(modeId)}
                              onMouseEnter={playHover}
                              aria-pressed={isSelected}
                              className={
                                isSelected
                                  ? "inline-flex items-center justify-center h-7 px-2.5 rounded-[6px] bg-ink text-page font-mono text-[11px] font-semibold border border-ink cursor-pointer transition-opacity hover:opacity-90"
                                  : "tactile-btn !h-7 !px-2.5 !rounded-[6px] !text-[11px] font-mono text-muted-foreground hover:text-ink cursor-pointer"
                              }
                            >
                              {cfg.shortLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2. Music & Resources Drawers */}
                    <div className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <Headphones
                          className="w-4 h-4 text-ink/80 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="font-sans text-xs sm:text-[13px] font-semibold text-ink block">
                            Music &amp; Dev Resources
                          </span>
                          <p className="font-sans text-[11.5px] text-muted-foreground mt-0.5">
                            Ambient lo-fi player &amp; curated engineering links on the left rail.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenDrawer("music")}
                          onMouseEnter={playHover}
                          className="tactile-btn !h-7 !px-2.5 !rounded-[6px] !text-[11px] font-mono text-muted-foreground hover:text-ink cursor-pointer"
                        >
                          Music
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenDrawer("resources")}
                          onMouseEnter={playHover}
                          className="tactile-btn !h-7 !px-2.5 !rounded-[6px] !text-[11px] font-mono text-muted-foreground hover:text-ink cursor-pointer"
                        >
                          Tools
                        </button>
                      </div>
                    </div>

                    {/* 3. Creative Mode Customizer */}
                    <div className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <SlidersHorizontal
                          className="w-4 h-4 text-ink/80 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="font-sans text-xs sm:text-[13px] font-semibold text-ink block">
                            Creative Mode Studio
                          </span>
                          <p className="font-sans text-[11.5px] text-muted-foreground mt-0.5">
                            Tune fonts, grid lines, corners &amp; scene motion live.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleOpenCreativeMode}
                        onMouseEnter={playHover}
                        className="tactile-btn !h-7 !px-2.5 !rounded-[6px] !text-[11px] font-mono text-muted-foreground hover:text-ink shrink-0 cursor-pointer"
                      >
                        Customize
                      </button>
                    </div>

                    {/* 4. AI Companion */}
                    <div className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <Sparkles
                          className="w-4 h-4 text-ink/80 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="font-sans text-xs sm:text-[13px] font-semibold text-ink block">
                            AI Portfolio Summary
                          </span>
                          <p className="font-sans text-[11.5px] text-muted-foreground mt-0.5">
                            Ask ChatGPT, Claude, or Perplexity about my projects.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleOpenChat}
                        onMouseEnter={playHover}
                        className="tactile-btn !h-7 !px-2.5 !rounded-[6px] !text-[11px] font-mono text-muted-foreground hover:text-ink shrink-0 cursor-pointer"
                      >
                        Open
                      </button>
                    </div>

                    {/* 5. Hidden Easter Eggs & Cursor Tour */}
                    <div className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <Gamepad2
                          className="w-4 h-4 text-ink/80 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="font-sans text-xs sm:text-[13px] font-semibold text-ink block">
                            Interactive Easter Eggs
                          </span>
                          <p className="font-sans text-[11.5px] text-muted-foreground mt-0.5">
                            Click the retro CRT, Thanos gauntlet, peeking mascots, honking GitHub truck &amp; margin pixel art.
                          </p>
                        </div>
                      </div>
                      {isTourEligibleRoute && (
                        <button
                          type="button"
                          onClick={handleReplayTour}
                          onMouseEnter={playHover}
                          className="!hidden lg:!inline-flex tactile-btn !h-7 !px-2.5 !rounded-[6px] !text-[11px] font-mono text-muted-foreground hover:text-ink shrink-0 gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                          <span>Tour</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="pt-3.5 mt-1 border-t border-border-hairline flex items-center justify-between gap-3">
                    <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground/75">
                      <kbd className="px-1.5 py-0.5 rounded bg-surface border border-border-hairline text-ink/80 text-[10px]">
                        ESC
                      </kbd>
                      <span>to close · reopen anytime via</span>
                      <span className="text-ink font-semibold">?</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        closeGuide(false);
                      }}
                      onMouseEnter={playHover}
                      className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 rounded-lg bg-ink text-page font-sans text-xs font-semibold hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] cursor-pointer"
                    >
                      Start exploring
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

export default PortfolioGuideModal;
