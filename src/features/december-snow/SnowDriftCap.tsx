"use client";

import React from "react";
import styles from "./SnowDriftCap.module.css";

export type SnowDriftVariant =
  | "card"
  | "banner"
  | "mascots-gap"
  | "truck"
  | "gallery"
  | "divider";

interface SnowDriftCapProps {
  variant: SnowDriftVariant;
  seed?: number;
  className?: string;
}

interface DriftSegment {
  x: number;
  width: number;
  crest: number; // height above the baseline (2..5)
  drips: number[]; // x offsets within segment (width 4) that drip down
}

function buildSegmentPaths(seg: DriftSegment, baseLineY: number) {
  const { x, width, crest, drips } = seg;
  const topY = baseLineY - crest;
  const rimRects: string[] = [];
  const bodyRects: string[] = [];
  const midRects: string[] = [];

  // Stepped pillowy pixel snow mound above the baseline
  const shoulder = crest >= 4 ? 5 : 3;
  const peakInset = crest >= 4 ? 10 : 6;
  const midW = Math.max(6, width - shoulder * 2);
  const peakW = Math.max(4, width - peakInset * 2);

  if (crest >= 4 && width >= 26) {
    // Upper fluffy dome
    rimRects.push(`M${x + peakInset} ${topY - 1}h${peakW}v1h-${peakW}z`);
    rimRects.push(
      `M${x + shoulder} ${topY}h${peakInset - shoulder}v1h-${peakInset - shoulder}z`
    );
    rimRects.push(
      `M${x + width - peakInset} ${topY}h${peakInset - shoulder}v1h-${peakInset - shoulder}z`
    );
    bodyRects.push(`M${x + peakInset} ${topY}h${peakW}v1h-${peakW}z`);
  } else {
    rimRects.push(`M${x + shoulder} ${topY}h${midW}v1h-${midW}z`);
  }

  // Sloped outer snow shoulders
  rimRects.push(`M${x + 1} ${topY + 1}h${Math.max(2, shoulder - 1)}v1h-${Math.max(2, shoulder - 1)}z`);
  rimRects.push(
    `M${x + width - shoulder} ${topY + 1}h${Math.max(2, shoulder - 1)}v1h-${Math.max(2, shoulder - 1)}z`
  );
  rimRects.push(`M${x} ${topY + 2}h1v${Math.max(1, crest - 1)}h-1z`);
  rimRects.push(`M${x + width - 1} ${topY + 2}h1v${Math.max(1, crest - 1)}h-1z`);

  // Main snow cushion body
  bodyRects.push(`M${x + shoulder} ${topY + 1}h${midW}v1h-${midW}z`);
  bodyRects.push(
    `M${x + 1} ${topY + 2}h${width - 2}v${Math.max(1, crest - 1)}h-${width - 2}z`
  );

  // Overhanging lip & icy underside shading across top border
  bodyRects.push(`M${x + 2} ${baseLineY + 1}h${width - 4}v1h-${width - 4}z`);
  midRects.push(`M${x + 3} ${baseLineY + 2}h${Math.max(2, width - 6)}v1h-${Math.max(2, width - 6)}z`);
  rimRects.push(`M${x + 2} ${baseLineY + 3}h${width - 4}v1h-${width - 4}z`);

  // Chunky pixel overhang snow drips
  for (let i = 0; i < drips.length; i++) {
    const dx = x + drips[i];
    const dropLen = i % 2 === 0 ? 3 : 2;
    bodyRects.push(`M${dx} ${baseLineY + 2}h4v${dropLen}h-4z`);
    midRects.push(`M${dx + 1} ${baseLineY + 2 + dropLen}h2v1h-2z`);
    rimRects.push(`M${dx} ${baseLineY + 3 + dropLen}h4v1h-4z`);
  }

  return {
    rim: rimRects.join(""),
    body: bodyRects.join(""),
    mid: midRects.join(""),
  };
}

function combineSegments(segments: DriftSegment[], baseLineY: number) {
  let rim = "";
  let body = "";
  let mid = "";
  for (const seg of segments) {
    const p = buildSegmentPaths(seg, baseLineY);
    rim += p.rim;
    body += p.body;
    mid += p.mid;
  }
  return { rim, body, mid };
}

const CARD_SEEDS: DriftSegment[][] = [
  [
    { x: 2, width: 50, crest: 4, drips: [12, 34] },
    { x: 58, width: 42, crest: 3, drips: [18] },
    { x: 106, width: 50, crest: 4, drips: [10, 32] },
  ],
  [
    { x: 4, width: 42, crest: 3, drips: [16] },
    { x: 52, width: 58, crest: 4, drips: [14, 38] },
    { x: 116, width: 40, crest: 4, drips: [12] },
  ],
  [
    { x: 4, width: 54, crest: 4, drips: [14, 36] },
    { x: 64, width: 38, crest: 3, drips: [14] },
    { x: 108, width: 48, crest: 4, drips: [14, 32] },
  ],
  [
    { x: 2, width: 40, crest: 3, drips: [14] },
    { x: 48, width: 48, crest: 4, drips: [16, 32] },
    { x: 102, width: 54, crest: 4, drips: [14, 36] },
  ],
];

const DIVIDER_SEEDS: DriftSegment[][] = [
  [
    { x: 6, width: 48, crest: 4, drips: [16] },
    { x: 68, width: 62, crest: 4, drips: [14, 40] },
    { x: 146, width: 48, crest: 3, drips: [18] },
    { x: 208, width: 62, crest: 4, drips: [16, 42] },
  ],
  [
    { x: 10, width: 58, crest: 4, drips: [14, 38] },
    { x: 82, width: 44, crest: 3, drips: [16] },
    { x: 140, width: 66, crest: 4, drips: [14, 44] },
    { x: 222, width: 48, crest: 3, drips: [16] },
  ],
  [
    { x: 4, width: 46, crest: 3, drips: [14] },
    { x: 60, width: 66, crest: 4, drips: [18, 44] },
    { x: 138, width: 52, crest: 4, drips: [20] },
    { x: 204, width: 68, crest: 4, drips: [14, 46] },
  ],
  [
    { x: 14, width: 54, crest: 4, drips: [18] },
    { x: 82, width: 56, crest: 4, drips: [14, 36] },
    { x: 152, width: 48, crest: 3, drips: [18] },
    { x: 214, width: 56, crest: 4, drips: [16, 38] },
  ],
];

const BANNER_SEGMENTS: DriftSegment[] = [
  { x: 8, width: 64, crest: 4, drips: [16, 42] },
  { x: 82, width: 54, crest: 4, drips: [20] },
  { x: 148, width: 60, crest: 4, drips: [14, 38] },
  { x: 220, width: 50, crest: 3, drips: [18] },
];

const TRUCK_SEGMENTS: DriftSegment[] = [
  { x: 6, width: 58, crest: 4, drips: [14, 38] },
  { x: 72, width: 66, crest: 4, drips: [18, 44] },
  { x: 146, width: 58, crest: 4, drips: [16, 38] },
  { x: 212, width: 62, crest: 4, drips: [16, 42] },
];

const GALLERY_SEEDS: DriftSegment[][] = [
  [
    { x: 6, width: 56, crest: 3, drips: [18] },
    { x: 76, width: 68, crest: 4, drips: [18, 46] },
  ],
  [
    { x: 10, width: 64, crest: 4, drips: [16, 42] },
    { x: 88, width: 56, crest: 3, drips: [20] },
  ],
  [
    { x: 12, width: 54, crest: 3, drips: [16] },
    { x: 76, width: 70, crest: 4, drips: [20, 48] },
  ],
  [
    { x: 8, width: 68, crest: 4, drips: [16, 44] },
    { x: 88, width: 58, crest: 3, drips: [22] },
  ],
];

// Mascot gaps on desktop (3-column grid: mascots occupy ~11-22%, 44-56%, 78-89%)
const MASCOT_OUTER_GAPS: DriftSegment[] = [
  { x: 2, width: 22, crest: 3, drips: [8] },
  { x: 216, width: 22, crest: 3, drips: [8] },
];

const MASCOT_INNER_GAPS: DriftSegment[] = [
  { x: 56, width: 48, crest: 4, drips: [14, 30] },
  { x: 136, width: 48, crest: 4, drips: [14, 30] },
];

const VARIANT_BOX_CLASS: Record<SnowDriftVariant, string> = {
  card: "-top-[7px] left-1.5 right-1.5 h-[16px] z-20",
  banner: "-top-[6px] left-3 right-3 h-[16px] z-20",
  "mascots-gap": "-top-[7px] left-1 right-1 h-[15px] z-10",
  truck: "-top-[6px] left-2 right-2 h-[15px] z-[6]",
  gallery: "-top-[5px] left-1.5 right-1.5 h-[14px] z-20",
  divider: "-top-[7px] left-0 right-0 h-[16px] z-10",
};

/**
 * SnowDriftCap
 *
 * Crisp pixel-art snowdrift overlay anchored to the top borders of cards,
 * containers, and section dividers during December. Uses cool ice-slate
 * edges and underside shading so snow caps read cleanly in Light and Dark modes.
 */
export function SnowDriftCap({
  variant,
  seed = 0,
  className = "",
}: SnowDriftCapProps) {
  const positionClass = VARIANT_BOX_CLASS[variant];

  if (variant === "mascots-gap") {
    const outer = combineSegments(MASCOT_OUTER_GAPS, 7);
    const inner = combineSegments(MASCOT_INNER_GAPS, 7);
    return (
      <div
        aria-hidden="true"
        className={`${styles.cap} ${positionClass} ${className}`}
      >
        {/* Outer corner snow caps visible across mobile & desktop */}
        <svg
          viewBox="0 0 240 16"
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
          className={styles.svg}
          focusable="false"
        >
          <path className={styles.snowBody} d={outer.body} />
          <path className={styles.snowMid} d={outer.mid} />
          <path className={styles.snowRim} d={outer.rim} />
          {/* Inner gap drifts shown only on md+ where mascots spread to 3 columns */}
          <g className="hidden md:inline">
            <path className={styles.snowBody} d={inner.body} />
            <path className={styles.snowMid} d={inner.mid} />
            <path className={styles.snowRim} d={inner.rim} />
          </g>
        </svg>
      </div>
    );
  }

  let viewBoxWidth = 280;
  let segments: DriftSegment[];

  if (variant === "card") {
    viewBoxWidth = 160;
    segments = CARD_SEEDS[((seed % CARD_SEEDS.length) + CARD_SEEDS.length) % CARD_SEEDS.length];
  } else if (variant === "gallery") {
    viewBoxWidth = 160;
    segments =
      GALLERY_SEEDS[((seed % GALLERY_SEEDS.length) + GALLERY_SEEDS.length) % GALLERY_SEEDS.length];
  } else if (variant === "banner") {
    segments = BANNER_SEGMENTS;
  } else if (variant === "truck") {
    segments = TRUCK_SEGMENTS;
  } else {
    segments =
      DIVIDER_SEEDS[((seed % DIVIDER_SEEDS.length) + DIVIDER_SEEDS.length) % DIVIDER_SEEDS.length];
  }

  const paths = combineSegments(segments, 7);

  return (
    <div
      aria-hidden="true"
      className={`${styles.cap} ${positionClass} ${className}`}
    >
      <svg
        viewBox={`0 0 ${viewBoxWidth} 16`}
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        className={styles.svg}
        focusable="false"
      >
        <path className={styles.snowBody} d={paths.body} />
        <path className={styles.snowMid} d={paths.mid} />
        <path className={styles.snowRim} d={paths.rim} />
      </svg>
    </div>
  );
}

export default SnowDriftCap;
