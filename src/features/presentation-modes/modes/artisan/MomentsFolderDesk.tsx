"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { LayoutGrid, Sparkles, X } from "lucide-react";
import type { ArtisanGalleryItem } from "./data";
import { useUISound } from "@/context/SoundContext";

interface MomentFolderDef {
  id: string;
  index: string;
  label: string;
  itemIds: string[];
}

const MOMENT_FOLDERS: MomentFolderDef[] = [
  {
    id: "studio",
    index: "01",
    label: "Studio & Meetups",
    itemIds: ["me", "networking"],
  },
  {
    id: "hackathons",
    index: "02",
    label: "Hackathons",
    itemIds: ["hackathon-2026", "hackathon-team", "recursia"],
  },
  {
    id: "capstones",
    index: "03",
    label: "Capstones",
    itemIds: ["capstone", "capstone-mock", "capstone-mock-panel"],
  },
  {
    id: "tech-tour",
    index: "04",
    label: "Tech Tour",
    itemIds: ["tour-departure", "rivan-it", "worldtech", "pagasa"],
  },
];

interface Point {
  x: number;
  y: number;
}

interface MomentsFolderDeskProps {
  items: ArtisanGalleryItem[];
  onOpenLightbox: (item: ArtisanGalleryItem, globalIndex: number) => void;
}

const CARD_W = 158;
const CARD_IMG_H = 110;
const CARD_TOTAL_H = CARD_IMG_H + 46;
const DEFAULT_CARDS_TOP_Y = 178;

/**
 * Minimalist tactile Artisan archival folder object:
 * Clean paper-stock silhouette with smooth curved tab, articulated 3D pocket flap,
 * and monochrome count pill. Photos reveal only when clicked.
 */
function ArtisanFolderObject({
  index,
  count,
  isHovered,
  isOpen,
  reducedMotion,
}: {
  index: string;
  count: number;
  isHovered: boolean;
  isOpen: boolean;
  reducedMotion: boolean;
}) {
  const flapTiming = reducedMotion
    ? "none"
    : "transform 300ms cubic-bezier(0.23, 1, 0.32, 1), border-color 180ms ease-out, box-shadow 220ms ease-out";

  return (
    <div
      className="relative w-[126px] h-[94px] sm:w-[144px] sm:h-[108px] select-none"
      style={{ perspective: "820px" }}
    >
      {/* Grounded contact shadow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-1.5 inset-x-3 h-3 rounded-full blur-md transition-all duration-300 ${
          isOpen
            ? "bg-black/22 dark:bg-black/75 scale-x-105"
            : isHovered
              ? "bg-black/18 dark:bg-black/65 scale-x-102"
              : "bg-black/12 dark:bg-black/50"
        }`}
      />

      {/* Back Archival Folder Shell + Smooth Curved Tab */}
      <svg
        viewBox="0 0 144 108"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="absolute inset-0 z-[1] w-full h-full overflow-visible"
      >
        <path
          d="M12 2H50C54.5 2 57.8 4.4 60.4 8.2L63.6 12.8C65.4 15.4 68.3 17 71.5 17H132C138.075 17 143 21.925 143 28V95C143 101.627 137.627 107 131 107H13C6.37258 107 1 101.627 1 95V13C1 6.92487 5.92487 2 12 2Z"
          className={`transition-colors duration-200 ${
            isOpen
              ? "fill-[#dedbd4] dark:fill-[#26262b] stroke-black/28 dark:stroke-white/28"
              : isHovered
                ? "fill-[#e4e1db] dark:fill-[#222226] stroke-black/20 dark:stroke-white/20"
                : "fill-[#ebe9e4] dark:fill-[#1b1b1f] stroke-black/12 dark:stroke-white/12"
          }`}
          strokeWidth="1.25"
        />
      </svg>

      {/* Embossed Index Number on the Folder Tab */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute z-[2] left-[11px] top-[5px] sm:left-[13px] sm:top-[6px] font-sans text-[8.5px] sm:text-[9px] font-medium tracking-[0.18em] tabular-nums transition-colors duration-150 ${
          isOpen || isHovered
            ? "text-foreground/85"
            : "text-muted-foreground/80"
        }`}
      >
        {index}
      </span>

      {/* Front Articulated Paper Pocket Flap */}
      <div
        aria-hidden="true"
        style={{
          transformOrigin: "bottom center",
          transform: isOpen
            ? "rotateX(-38deg) scaleY(0.95)"
            : isHovered
              ? "rotateX(-20deg)"
              : "rotateX(0deg)",
          transition: flapTiming,
        }}
        className={`absolute z-20 inset-x-0 bottom-0 h-[72px] sm:h-[82px] rounded-[13px] border bg-gradient-to-b flex flex-col justify-between p-2.5 sm:p-3 ${
          isOpen
            ? "from-[#ffffff] to-[#f1efe9] dark:from-[#2c2c31] dark:to-[#1d1d21] border-black/30 dark:border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_20px_-6px_rgba(0,0,0,0.18)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_24px_-6px_rgba(0,0,0,0.75)]"
            : isHovered
              ? "from-[#fcfbf9] to-[#efede7] dark:from-[#28282d] dark:to-[#1b1b1f] border-black/22 dark:border-white/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_6px_16px_-4px_rgba(0,0,0,0.15)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_8px_20px_-4px_rgba(0,0,0,0.7)]"
              : "from-[#faf9f6] to-[#efede8] dark:from-[#242428] dark:to-[#17171a] border-black/12 dark:border-white/14 shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_3px_10px_-3px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.11),0_4px_14px_-3px_rgba(0,0,0,0.6)]"
        }`}
      >
        {/* Subtle debossed paper crease */}
        <div className="w-full h-px bg-black/[0.06] dark:bg-white/[0.08] rounded-full" />

        {/* Minimal count badge */}
        <div className="flex items-end justify-end">
          <span
            className={`font-sans text-[9px] font-medium tabular-nums leading-none px-1.5 py-[3px] rounded-full transition-colors duration-150 ${
              isOpen
                ? "bg-foreground text-background"
                : "bg-black/[0.06] dark:bg-white/[0.09] text-foreground/75"
            }`}
          >
            {String(count).padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  );
}

function clampPoint(
  p: Point,
  canvasW: number,
  canvasH: number,
  topY: number
): Point {
  const pad = 8;
  return {
    x: Math.min(Math.max(p.x, pad), Math.max(pad, canvasW - CARD_W - pad)),
    y: Math.min(
      Math.max(p.y, topY),
      Math.max(topY, canvasH - CARD_TOTAL_H - pad)
    ),
  };
}

/** Deterministic playful tilt in degrees (-5.5 .. +5.5) per card index */
function deterministicTilt(seed: number): number {
  const frac = Math.sin(seed * 12.9898 + 4.1414) * 43758.5453;
  const n = frac - Math.floor(frac);
  return Number(((n - 0.5) * 11).toFixed(1));
}

/** Compute organic scattered positions fanning out cleanly below the folder row */
function computeScatteredPositions(
  count: number,
  canvasW: number,
  canvasH: number,
  originX: number,
  topY: number
): Point[] {
  const usableW = Math.max(CARD_W + 16, canvasW - 16);
  const centerX = originX * 0.22 + (canvasW / 2 - CARD_W / 2) * 0.78;
  const baseY = topY + 12;

  if (count === 2) {
    const spread = Math.min(205, usableW * 0.3);
    return [
      clampPoint({ x: centerX - spread * 0.62, y: baseY + 16 }, canvasW, canvasH, topY),
      clampPoint({ x: centerX + spread * 0.62, y: baseY + 2 }, canvasW, canvasH, topY),
    ];
  }

  if (count === 3) {
    const spread = Math.min(215, usableW * 0.31);
    return [
      clampPoint({ x: centerX - spread, y: baseY + 20 }, canvasW, canvasH, topY),
      clampPoint({ x: centerX, y: baseY }, canvasW, canvasH, topY),
      clampPoint({ x: centerX + spread, y: baseY + 24 }, canvasW, canvasH, topY),
    ];
  }

  if (count === 4 && usableW >= CARD_W * 4 + 36) {
    const gap = Math.min(22, (usableW - CARD_W * 4) / 3);
    const totalRowW = CARD_W * 4 + gap * 3;
    const startX = (canvasW - totalRowW) / 2;
    const waveY = [18, 2, 24, 6];
    return Array.from({ length: 4 }, (_, i) =>
      clampPoint(
        { x: startX + i * (CARD_W + gap), y: baseY + waveY[i] },
        canvasW,
        canvasH,
        topY
      )
    );
  }

  const spreadX = Math.min(185, usableW * 0.28);
  return Array.from({ length: count }, (_, i) => {
    const colOffset =
      (i % 2 === 0 ? -1 : 1) * spreadX * (i < 2 ? 0.78 : 0.64) +
      (i % 2 === 0 ? -8 : 8);
    const rowOffset =
      i < 2
        ? baseY + (i === 0 ? 10 : 2)
        : baseY + CARD_TOTAL_H + 14 + (i === 2 ? 4 : -6);
    return clampPoint(
      { x: centerX + colOffset, y: rowOffset },
      canvasW,
      canvasH,
      topY
    );
  });
}

/** Compute tidy grid positions below the folder row */
function computeGridPositions(
  count: number,
  canvasW: number,
  canvasH: number,
  topY: number
): Point[] {
  const gapX = 16;
  const gapY = 16;
  const cols = Math.max(
    1,
    Math.min(count, Math.floor((canvasW - 16 + gapX) / (CARD_W + gapX)))
  );
  const rowWidth = cols * CARD_W + (cols - 1) * gapX;
  const startX = Math.max(8, (canvasW - rowWidth) / 2);
  const startY = topY + 12;

  return Array.from({ length: count }, (_, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    return clampPoint(
      {
        x: startX + col * (CARD_W + gapX),
        y: startY + row * (CARD_TOTAL_H + gapY),
      },
      canvasW,
      canvasH,
      topY
    );
  });
}

export function MomentsFolderDesk({
  items,
  onOpenLightbox,
}: MomentsFolderDeskProps) {
  const { playClick, playHover } = useUISound();
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const dockRowRef = useRef<HTMLDivElement | null>(null);
  const folderRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const burstTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [hoveredFolderId, setHoveredFolderId] = useState<string | null>(null);
  const [openState, setOpenState] = useState<{
    folderId: string;
    settled: boolean;
    bursting: boolean;
  } | null>(null);
  const [arranged, setArranged] = useState(false);
  const [positions, setPositions] = useState<Record<string, Point>>({});
  const [zOrder, setZOrder] = useState<string[]>([]);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [cardsTopY, setCardsTopY] = useState(DEFAULT_CARDS_TOP_Y);
  const [canvasWidth, setCanvasWidth] = useState(768);

  const dragRef = useRef<{
    itemId: string;
    dx: number;
    dy: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  const itemIndexMap = useMemo(() => {
    const map = new Map<string, { item: ArtisanGalleryItem; index: number }>();
    items.forEach((item, index) => map.set(item.id, { item, index }));
    return map;
  }, [items]);

  const folders = useMemo(
    () =>
      MOMENT_FOLDERS.map((folder) => ({
        ...folder,
        entries: folder.itemIds
          .map((id) => itemIndexMap.get(id))
          .filter(
            (e): e is { item: ArtisanGalleryItem; index: number } => Boolean(e)
          ),
      })).filter((f) => f.entries.length > 0),
    [itemIndexMap]
  );

  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqDesktop = window.matchMedia("(min-width: 640px)");
    const sync = () => {
      setReducedMotion(mqMotion.matches);
      setIsDesktop(mqDesktop.matches);
    };
    sync();
    mqMotion.addEventListener("change", sync);
    mqDesktop.addEventListener("change", sync);
    return () => {
      mqMotion.removeEventListener("change", sync);
      mqDesktop.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    };
  }, []);

  const measureGeometry = useCallback(() => {
    const canvas = canvasRef.current;
    const dock = dockRowRef.current;
    const w = canvas?.clientWidth || 768;
    let topY = DEFAULT_CARDS_TOP_Y;
    if (canvas && dock) {
      const cRect = canvas.getBoundingClientRect();
      const dRect = dock.getBoundingClientRect();
      // Reserve space below folder row for the slim controls bar when open
      topY = Math.max(170, Math.round(dRect.bottom - cRect.top + 48));
    }
    return { w, topY };
  }, []);

  useLayoutEffect(() => {
    if (!isDesktop) return;
    const syncMetrics = () => {
      const { w, topY } = measureGeometry();
      setCanvasWidth(w);
      setCardsTopY(topY);
    };
    syncMetrics();
    window.addEventListener("resize", syncMetrics);
    return () => window.removeEventListener("resize", syncMetrics);
  }, [isDesktop, measureGeometry]);

  const getFolderOrigin = useCallback((folderId: string): Point => {
    const canvas = canvasRef.current;
    const btn = folderRefs.current[folderId];
    if (!canvas || !btn) return { x: 260, y: 20 };
    const cRect = canvas.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    return {
      x: bRect.left - cRect.left + bRect.width / 2 - CARD_W / 2,
      y: bRect.top - cRect.top + 14,
    };
  }, []);

  const getOpenCanvasHeight = useCallback(
    (count: number, w: number, topY: number) => {
      const fitsSingleRow = count <= 3 || w - 16 >= CARD_W * 4 + 36;
      const rows = fitsSingleRow ? 1 : 2;
      return topY + rows * CARD_TOTAL_H + (rows === 2 ? 42 : 44);
    },
    []
  );

  const activeFolder = useMemo(
    () => folders.find((f) => f.id === openState?.folderId) ?? null,
    [folders, openState]
  );

  const closeFolder = useCallback(
    (onClosed?: () => void) => {
      if (!openState) {
        onClosed?.();
        return;
      }
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);

      if (reducedMotion || !isDesktop) {
        setOpenState(null);
        setArranged(false);
        onClosed?.();
        return;
      }

      const currentCount =
        folders.find((f) => f.id === openState.folderId)?.entries.length ?? 0;
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
      setOpenState({
        folderId: openState.folderId,
        settled: false,
        bursting: false,
      });
      const closeDuration = 340 + 22 * Math.max(0, currentCount - 1) + 25;
      closeTimerRef.current = setTimeout(() => {
        setOpenState(null);
        setArranged(false);
        onClosed?.();
      }, closeDuration);
    },
    [openState, folders, reducedMotion, isDesktop]
  );

  const openFolder = useCallback(
    (folderId: string) => {
      const folder = folders.find((f) => f.id === folderId);
      if (!folder) return;

      const { w, topY } = measureGeometry();
      const h = getOpenCanvasHeight(folder.entries.length, w, topY);
      setCanvasWidth(w);
      setCardsTopY(topY);

      const origin = getFolderOrigin(folderId);
      const targetPoints = computeScatteredPositions(
        folder.entries.length,
        w,
        h,
        origin.x,
        topY
      );

      const nextPositions: Record<string, Point> = {};
      folder.entries.forEach((entry, idx) => {
        nextPositions[entry.item.id] = targetPoints[idx];
      });

      setPositions(nextPositions);
      setZOrder(folder.entries.map((e) => e.item.id));
      setArranged(false);

      if (reducedMotion || !isDesktop) {
        setOpenState({ folderId, settled: true, bursting: false });
        return;
      }

      if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
      setOpenState({ folderId, settled: false, bursting: true });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setOpenState((prev) =>
            prev && prev.folderId === folderId
              ? { folderId, settled: true, bursting: true }
              : prev
          );
          burstTimerRef.current = setTimeout(() => {
            setOpenState((prev) =>
              prev && prev.folderId === folderId
                ? { ...prev, bursting: false }
                : prev
            );
          }, 560 + folder.entries.length * 24);
        });
      });
    },
    [
      folders,
      measureGeometry,
      getOpenCanvasHeight,
      getFolderOrigin,
      reducedMotion,
      isDesktop,
    ]
  );

  const toggleFolder = useCallback(
    (folderId: string) => {
      playClick();
      if (openState?.folderId === folderId && openState.settled) {
        closeFolder();
        return;
      }
      if (openState) {
        closeFolder(() => openFolder(folderId));
      } else {
        openFolder(folderId);
      }
    },
    [playClick, openState, closeFolder, openFolder]
  );

  const toggleArrange = useCallback(() => {
    if (!activeFolder) return;
    playClick();
    const { w, topY } = measureGeometry();
    const h = getOpenCanvasHeight(activeFolder.entries.length, w, topY);
    const origin = getFolderOrigin(activeFolder.id);
    const nextArranged = !arranged;
    const targetPoints = nextArranged
      ? computeGridPositions(activeFolder.entries.length, w, h, topY)
      : computeScatteredPositions(
          activeFolder.entries.length,
          w,
          h,
          origin.x,
          topY
        );

    const nextPositions: Record<string, Point> = {};
    activeFolder.entries.forEach((entry, idx) => {
      nextPositions[entry.item.id] = targetPoints[idx];
    });
    setPositions(nextPositions);
    setArranged(nextArranged);
  }, [
    activeFolder,
    arranged,
    measureGeometry,
    getOpenCanvasHeight,
    getFolderOrigin,
    playClick,
  ]);

  // Keep cards clamped on viewport resize
  useLayoutEffect(() => {
    if (!activeFolder || !isDesktop) return;
    const handleResize = () => {
      const { w, topY } = measureGeometry();
      const h = getOpenCanvasHeight(activeFolder.entries.length, w, topY);
      setCanvasWidth(w);
      setCardsTopY(topY);
      setPositions((prev) => {
        const next: Record<string, Point> = {};
        for (const [id, pt] of Object.entries(prev)) {
          next[id] = clampPoint(pt, w, h, topY);
        }
        return next;
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [activeFolder, isDesktop, measureGeometry, getOpenCanvasHeight]);

  // Escape closes open folder (yields to open Lightbox modal when body scroll is locked)
  useEffect(() => {
    if (!openState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && document.body.style.overflow !== "hidden") {
        closeFolder();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openState, closeFolder]);

  // Pointer drag handlers for desktop photo cards
  const handleCardPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    itemId: string
  ) => {
    if (e.button !== 0 || !isDesktop || !openState?.settled) return;
    const current = positions[itemId];
    if (!current) return;

    try {
      canvasRef.current?.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors
    }

    dragRef.current = {
      itemId,
      dx: e.clientX - current.x,
      dy: e.clientY - current.y,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
    setDraggingId(itemId);
    setZOrder((prev) => [...prev.filter((id) => id !== itemId), itemId]);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || !activeFolder) return;
    const el = cardRefs.current[drag.itemId];
    if (!el) return;

    const { w, topY } = measureGeometry();
    const h = getOpenCanvasHeight(activeFolder.entries.length, w, topY);
    const next = clampPoint(
      { x: e.clientX - drag.dx, y: e.clientY - drag.dy },
      w,
      h,
      topY
    );
    if (
      Math.abs(e.clientX - drag.startX) > 4 ||
      Math.abs(e.clientY - drag.startY) > 4
    ) {
      drag.moved = true;
    }
    el.style.transform = `translate3d(${next.x}px, ${next.y}px, 0) scale(1.03) rotate(0deg)`;
  };

  const handleCanvasPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || !activeFolder) return;
    dragRef.current = null;
    setDraggingId(null);

    try {
      canvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore pointer release errors
    }

    const { w, topY } = measureGeometry();
    const h = getOpenCanvasHeight(activeFolder.entries.length, w, topY);
    if (drag.moved) {
      const next = clampPoint(
        { x: e.clientX - drag.dx, y: e.clientY - drag.dy },
        w,
        h,
        topY
      );
      setPositions((prev) => ({ ...prev, [drag.itemId]: next }));
      setArranged(false);
    } else {
      const entry = itemIndexMap.get(drag.itemId);
      if (entry) {
        onOpenLightbox(entry.item, entry.index);
      }
    }
  };

  const desktopCanvasHeight = activeFolder
    ? getOpenCanvasHeight(activeFolder.entries.length, canvasWidth, cardsTopY)
    : 158;

  return (
    <div
      ref={canvasRef}
      onPointerMove={handleCanvasPointerMove}
      onPointerUp={handleCanvasPointerEnd}
      onPointerCancel={handleCanvasPointerEnd}
      style={
        isDesktop
          ? {
              minHeight: desktopCanvasHeight,
              transition: reducedMotion
                ? "none"
                : "min-height 380ms cubic-bezier(0.23, 1, 0.32, 1)",
            }
          : undefined
      }
      className="relative w-full pt-2 pb-1 select-none"
    >
      {/* Tactile Artisan Folder Row — directly on the open canvas */}
      <div
        ref={dockRowRef}
        role="group"
        aria-label="Moment folders"
        className="relative z-20 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-6 sm:gap-x-5 items-start justify-items-center"
      >
        {folders.map((folder) => {
          const isOpen = openState?.folderId === folder.id;
          const isHovered = hoveredFolderId === folder.id;

          return (
            <button
              key={folder.id}
              ref={(el) => {
                folderRefs.current[folder.id] = el;
              }}
              type="button"
              onClick={() => toggleFolder(folder.id)}
              onPointerEnter={() => {
                setHoveredFolderId(folder.id);
                playHover();
              }}
              onPointerLeave={() =>
                setHoveredFolderId((prev) => (prev === folder.id ? null : prev))
              }
              aria-expanded={isOpen}
              aria-label={`${folder.label}, ${folder.entries.length} moments`}
              className="group flex flex-col items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-2xl px-1.5 py-1 transition-transform duration-150 ease-out active:scale-[0.98] cursor-pointer"
            >
              <ArtisanFolderObject
                index={folder.index}
                count={folder.entries.length}
                isHovered={isHovered}
                isOpen={isOpen}
                reducedMotion={reducedMotion}
              />

              <span
                className={`font-mono text-[15px] sm:text-base font-semibold tracking-tight text-center leading-snug transition-colors duration-150 ${
                  isOpen
                    ? "text-foreground underline decoration-foreground/40 underline-offset-4"
                    : "text-foreground/90 group-hover:text-foreground"
                }`}
              >
                {folder.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Quiet Controls Row — appears only when a folder is open */}
      {activeFolder && (
        <div className="relative z-30 mt-3 flex items-center justify-end gap-1.5">
          {isDesktop && (
            <button
              type="button"
              onClick={toggleArrange}
              aria-pressed={arranged}
              title={arranged ? "Scatter photos" : "Arrange into grid"}
              className={`inline-flex items-center gap-1.5 h-7 px-3 rounded-full border text-[11px] font-sans font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                arranged
                  ? "border-foreground bg-foreground text-background"
                  : "border-black/12 dark:border-white/12 bg-background text-foreground hover:bg-foreground/[0.04]"
              }`}
            >
              {arranged ? (
                <Sparkles className="size-3" aria-hidden="true" />
              ) : (
                <LayoutGrid className="size-3" aria-hidden="true" />
              )}
              <span>{arranged ? "Scatter" : "Arrange"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playClick();
              closeFolder();
            }}
            aria-label="Close open folder"
            title="Close (Esc)"
            className="inline-flex items-center justify-center size-7 rounded-full border border-black/12 dark:border-white/12 bg-background text-muted-foreground hover:text-foreground hover:border-black/25 dark:hover:border-white/25 transition-all duration-150 active:scale-[0.97] cursor-pointer"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Desktop Interactive Burst-Out Photo Layer */}
      {isDesktop && activeFolder && (
        <div className="pointer-events-none absolute inset-0 z-10">
          {activeFolder.entries.map((entry, idx) => {
            const { item } = entry;
            const origin = getFolderOrigin(activeFolder.id);
            const target = positions[item.id] ?? {
              x: origin.x,
              y: cardsTopY + 12,
            };
            const isDragging = draggingId === item.id;
            const isSettled = Boolean(openState?.settled);
            const tilt = arranged
              ? 0
              : deterministicTilt(idx + activeFolder.id.length * 7);

            const transform = !isSettled
              ? `translate3d(${origin.x}px, ${origin.y}px, 0) scale(0.35) rotate(${tilt * 1.4}deg)`
              : `translate3d(${target.x}px, ${target.y}px, 0) scale(1) rotate(${tilt}deg)`;

            let transition = "transform 260ms cubic-bezier(0.23, 1, 0.32, 1)";
            if (isDragging || reducedMotion) {
              transition = "none";
            } else if (!isSettled) {
              const closeDelay = (activeFolder.entries.length - 1 - idx) * 22;
              transition = `transform 340ms cubic-bezier(0.4, 0, 1, 1) ${closeDelay}ms, opacity 220ms linear ${closeDelay}ms`;
            } else if (openState?.bursting) {
              const openDelay = idx * 24;
              transition = `transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1) ${openDelay}ms, opacity 160ms linear ${openDelay}ms`;
            }

            const stackRank = zOrder.indexOf(item.id);

            return (
              <div
                key={item.id}
                ref={(el) => {
                  cardRefs.current[item.id] = el;
                }}
                role="button"
                tabIndex={isSettled ? 0 : -1}
                aria-label={`Inspect ${item.title}`}
                onPointerDown={(e) => handleCardPointerDown(e, item.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onOpenLightbox(item, entry.index);
                  }
                }}
                style={{
                  width: CARD_W,
                  transform,
                  transition,
                  opacity: isSettled ? 1 : 0,
                  zIndex: (stackRank >= 0 ? stackRank : idx) + 10,
                  touchAction: "none",
                  cursor: isDragging ? "grabbing" : "grab",
                }}
                className="pointer-events-auto group absolute left-0 top-0 flex flex-col items-center gap-1.5 outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 rounded-xl"
              >
                <div
                  className={`w-full rounded-xl bg-background p-1.5 border border-black/10 dark:border-white/15 transition-shadow duration-200 ${
                    isDragging
                      ? "shadow-[0_16px_32px_-8px_rgba(0,0,0,0.32)] dark:shadow-[0_18px_38px_-8px_rgba(0,0,0,0.88)]"
                      : "shadow-[0_4px_14px_-4px_rgba(0,0,0,0.16)] dark:shadow-[0_6px_18px_-4px_rgba(0,0,0,0.72)] group-hover:shadow-[0_10px_24px_-6px_rgba(0,0,0,0.24)]"
                  }`}
                >
                  <div
                    className="relative w-full overflow-hidden rounded-[8px] bg-black/[0.04] dark:bg-white/[0.04]"
                    style={{ height: CARD_IMG_H }}
                  >
                    <Image
                      src={item.src}
                      alt={item.title}
                      fill
                      sizes="170px"
                      draggable={false}
                      className="pointer-events-none object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
                <p
                  title={item.title}
                  className="w-full line-clamp-2 text-center font-sans text-[11px] font-medium leading-snug text-foreground/80 group-hover:text-foreground transition-colors duration-150"
                >
                  {item.title}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Mobile Clean 2-Column Reveal */}
      {!isDesktop && activeFolder && (
        <div className="mt-3 grid grid-cols-2 gap-3 animate-in fade-in duration-200">
          {activeFolder.entries.map((entry) => {
            const { item } = entry;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenLightbox(item, entry.index)}
                className="group flex flex-col items-center gap-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 rounded-xl active:scale-[0.98] transition-transform cursor-pointer"
              >
                <div className="w-full rounded-xl bg-background p-1.5 border border-black/10 dark:border-white/15 shadow-sm">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[8px] bg-black/[0.04] dark:bg-white/[0.04]">
                    <Image
                      src={item.src}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 45vw, 180px"
                      className="object-cover"
                    />
                  </div>
                </div>
                <span className="w-full line-clamp-2 text-center font-sans text-[11px] font-medium leading-snug text-foreground/85">
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MomentsFolderDesk;
