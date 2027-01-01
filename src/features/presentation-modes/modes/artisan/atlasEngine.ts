"use client";

/**
 * 100% pixel-cloned `tv-swarm` interactive engine from finnolivertaylor.com.
 * Drives:
 *  - 5 transparent WebP Atlas statue poses (`bowed`, `up`, `forward`, `broken`, `wreck`)
 *  - 3x rasterized CRT `screen-cage.svg` Chamfer distance field + clipping `visiblePath`
 *  - Boids pixel-cursor flock bursting out of the CRT with real-time pointer avoidance
 *  - Convex-hull-constrained trapped cursor with 3 escape lunges, mouse tracking, and pixel hearts
 *  - 3-stage CRT glass cracks -> pixel Voronoi shard shatter + electrical sparks + `!` cursor escape
 *  - Full fiery Dap-Up handshake state machine (13-frame star, 6-frame clasp fire, surge, orange glow, whiteout)
 *  - Magnetic mouse-port radial hull steering (`hypno-1..4` + `spark-1..2`)
 */

import type { AtlasSfxEngine } from "./atlasSfx";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

export type StatuePose = "bowed" | "up" | "forward" | "broken" | "wreck";

export interface WhiteoutState {
  a: number;
  x: number;
  y: number;
  r: number;
}

export interface AtlasEngineCallbacks {
  onWhiteoutChange?: (white: WhiteoutState | null) => void;
  onPoseChange?: (pose: StatuePose) => void;
  onGlassChange?: (level: number, phase: "intact" | "shattering" | "broken") => void;
  onHandAwayChange?: (away: boolean) => void;
  onDapOfferChange?: (offer: boolean) => void;
}

export interface AtlasEngineConfig {
  stageEl: HTMLDivElement;
  canvasEl: HTMLCanvasElement;
  statueSlotEl: HTMLDivElement;
  poses: Record<StatuePose, HTMLImageElement | null>;
  glowEl: HTMLDivElement | null;
  glowCoreEl: HTMLDivElement | null;
  handOffRef: React.MutableRefObject<boolean>;
  handReadyRef: React.MutableRefObject<boolean>;
  sfx?: AtlasSfxEngine | null;
  callbacks?: AtlasEngineCallbacks;
}

export interface AtlasEngineHandle {
  replay: () => void;
  settle: () => void;
  layout: () => void;
  setPaused: (paused: boolean) => void;
  setHandHeld: (held: boolean) => void;
  drive: (stagePoint: Point | null) => void;
  jolt: () => void;
  tapGlass: (clientX: number, clientY: number) => "crack" | "shatter" | null;
  tapHand: (clientX: number, clientY: number) => boolean;
  tapFire: (clientX: number, clientY: number, handX: number, handY: number) => boolean;
  getPortViewport: () => Point;
  getScreenViewport: () => Rect;
  getArtRect: () => Rect;
  getScreenRect: () => Rect;
  isGlassIntact: () => boolean;
  destroy: () => void;
}

// Exact normalized coordinates from finnolivertaylor.com
export const SCREEN_NORM: Rect = {
  x: 0.29494,
  y: 0.09043,
  w: 0.23706,
  h: 0.23178,
};

export const PORT_NORM = {
  x: 267 / 1100,
  y: 439 / 1100,
  w: 26 / 1100,
  h: 25 / 1100,
  lean: 3 / 26,
};

const TIP = { tipX: 9.3 / 56, tipY: 5.3 / 78 };
const INTRINSIC = Math.atan2(-72.7, -46.7);
const BASE_DIR = (-168 * Math.PI) / 180;
const MOBILE_ESCAPE_DIR = (-174 * Math.PI) / 180;
const MOBILE_BACK_DIR = (6 * Math.PI) / 180;

const CFG = {
  rate: 52,
  speed: 430,
  spread: 46,
  wander: 70,
  size: 40,
  sep: 100,
  cohesion: 100,
  alignment: 100,
  avoid: 900,
  avoidRadius: 55,
  avoidHard: 1,
  secondRate: 90,
  mobileRate: 90,
  secondLag: 0.6,
  stream: 3,
  fade: 0.45,
  gap: 0.9,
  tail: 2.6,
  attempts: 3,
  escapeSpeed: 300,
  bounce: 0.42,
  recoil: 0.34,
  settle: 0.55,
  followSpeed: 6.2,
  turnSpeed: 9,
  idleSpeed: 1.9,
  lungeEvery: 3.4,
  reachRange: 90,
  heartRange: 22,
  heartRate: 9,
  heartDrift: 30,
  heartSpread: 150,
  heartRise: 26,
  heartLife: 0.95,
  heartJitter: 8,
  heartScale: 1,
  heartHold: 0.35,
  sparkRate: 16,
  sparkDrift: 24,
  sparkSpread: 110,
  sparkRise: 38,
  sparkLife: 0.85,
  sparkJitter: 5,
  sparkHold: 0.15,
  dapRadius: 150,
  dapGlide: 520,
  dapMeet: 220,
  dapSnap: 70,
  dapBrace: 180,
  dapHold: 420,
  dapStarOutAt: 9,
  dapStarIn: 90,
  dapStarOut: 26,
  dapStar: 850,
  dapRing: 260,
  dapWhite: 360,
  dapFlash: 240,
  dapReveal: 1500,
  dapBurnMin: 700,
  dapCool: 1080,
  dapBack: 420,
  dapRejoin: 0.7,
  dapBreak: 1.45,
  dapJoin: 80,
  dapFire: 90,
  dapSurge: 810,
  dapThrob: 4,
  dapThrobMs: 260,
  dapShudder: 7,
  dapShudderMs: 320,
  dapGrip: 30,
  dapGripTake: 0.55,
  dapGripBack: 7,
  dapReach: 170,
  dapReachNear: 10,
  dapReady: 1.6,
  dapWait: 3,
  dapWaitMs: 2600,
  dapPxs: 3,
  dapRearX: 48,
  dapRearY: 54,
  dapGapX: 8,
  dapGapY: 22,
  dapSpotX: 0.5,
  dapSpotY: 0.5,
  dapBob: 6,
  dapBobMs: 2200,
  tapOver: 150,
  tapDown: 700,
  tapFade: 140,
  tapWaitMax: 900,
  tapDive: 260,
  tapBurn: 1100,
  tapBreakX: 60,
  tapBreakY: 70,
  tapBreak: 320,
  tapHome: 1100,
  tapBob: 4,
  tapBobMs: 1800,
  tapSwap: 160,
  dapGlow: 316,
  dapGlowCore: 0.677,
  dapGlowHalo: 0.48,
  dapGlowMax: 1,
  headFade: 260,
  faceDelay: 1,
} as const;

const CRACK_BOXES = [
  { x: 220, y: 798, w: 40, h: 36 },
  { x: 198, y: 776, w: 86, h: 84 },
  { x: 155, y: 733, w: 170, h: 166 },
];

const CRACK_GRAY = "#7C7C7C";
const SPARK_COLORS = ["#ffffff", "#fff3b0"];
const EXCLAIM_GRID = ["KKK", "KWK", "KWK", "KWK", "KKK", "KWK", "KKK"];

const DAP_TIMELINE: [string, keyof typeof CFG][] = [
  ["glide", "dapGlide"],
  ["brace", "dapBrace"],
  ["star", "dapStar"],
  ["meet", "dapSnap"],
  ["hold", "dapHold"],
  ["ring", "dapRing"],
  ["white", "dapWhite"],
  ["flash", "dapFlash"],
  ["reveal", "dapReveal"],
];

const DAP_REDUCED_KEEP = new Set(["glide", "meet", "hold", "reveal"]);
const DAP_COMMITTED = new Set(["white", "flash", "reveal"]);
const DAP_JOINED = new Set(["ring", "white", "flash", "reveal", "burning"]);
const DAP_POST = new Set(["burning", "parting", "back", "rest", "rejoin", "done"]);

const SPRITE_DIVISOR: Record<string, number> = {
  dapYours: 12,
  dapTheirs: 12,
  dapClasp: 3,
  dapRest: 3,
  clasp: 4,
  claspSurge: 4,
  yours: 12,
  theirs: 3,
  yoursOut: 12,
  hand: 4,
  star: 3,
};

const SPRITE_ANCHOR: Record<string, [number, number]> = {
  dapYours: [0.497, 0.452],
  dapTheirs: [0.498, 0.498],
  dapClasp: [0.5, 0.5],
  dapRest: [0.5, 0.5],
  clasp: [0.472, 0.665],
  yours: [0.481, 0.65],
  theirs: [0.472, 0.612],
  claspSurge: [0.472, 0.665],
  star: [0.5, 0.5],
  yoursOut: [0.481, 0.65],
};

function wrapAngle(from: number, to: number): number {
  let d = to - from;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

function hashCell(cx: number, cy: number, band: number): number {
  return ((cx + 4096) * 8192 + (cy + 4096)) * 2 + band;
}

function totalIntroTime(): number {
  return CFG.stream + CFG.fade + CFG.gap + CFG.tail;
}

function spawnRateAt(t: number): number {
  if (t < 0.35) return CFG.rate * (t / 0.35);
  if (t < CFG.stream) return CFG.rate;
  if (t < CFG.stream + CFG.fade) {
    return CFG.rate * (1 - (t - CFG.stream) / CFG.fade);
  }
  return 0;
}

interface RasterSprite {
  build: (height: number) => boolean;
  invalidate: () => void;
  readonly canvas: HTMLCanvasElement;
  readonly w: number;
  readonly h: number;
  readonly ready: boolean;
  readonly ink: number;
  nativeH: number;
}

function createRasterSprite(img: HTMLImageElement): RasterSprite {
  const canvas = document.createElement("canvas");
  let key = "";
  let w = 0;
  let h = 0;
  let ink = 1;
  let nativeH = img.complete && img.naturalHeight ? img.naturalHeight : 0;

  if (!nativeH) {
    img.addEventListener(
      "load",
      () => {
        nativeH = img.naturalHeight;
      },
      { once: true }
    );
  }

  return {
    build(targetH: number) {
      if (!img.complete || !img.naturalWidth || !img.naturalHeight) return false;
      const dpr = 1.5 * Math.min(window.devicePixelRatio || 1, 2);
      const nextKey = `${targetH.toFixed(2)}@${dpr.toFixed(2)}`;
      if (nextKey === key) return true;
      key = nextKey;
      h = targetH;
      w = (targetH * img.naturalWidth) / img.naturalHeight;
      canvas.width = Math.max(1, Math.ceil(w * dpr));
      canvas.height = Math.max(1, Math.ceil(h * dpr));
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let first = -1;
      let last = -1;
      for (let y = 0; y < canvas.height; y++) {
        let hit = false;
        for (let x = 0; x < canvas.width; x++) {
          if (data[(y * canvas.width + x) * 4 + 3] > 180) {
            hit = true;
            break;
          }
        }
        if (hit) {
          if (first < 0) first = y;
          last = y;
        }
      }
      ink = first < 0 ? 1 : (last - first + 1) / canvas.height;
      return true;
    },
    invalidate() {
      key = "";
    },
    get canvas() {
      return canvas;
    },
    get w() {
      return w;
    },
    get h() {
      return h;
    },
    get ready() {
      return key !== "";
    },
    get ink() {
      return ink;
    },
    get nativeH() {
      return nativeH;
    },
    set nativeH(v: number) {
      nativeH = v;
    },
  };
}

function loadImg(src: string): HTMLImageElement {
  const img = new Image();
  img.src = src;
  return img;
}

function computeConvexHull(
  canvas: HTMLCanvasElement,
  tipX: number,
  tipY: number,
  maxPts = 14
): Point[] {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  const { width: w, height: h } = canvas;
  const data = ctx.getImageData(0, 0, w, h).data;
  const pts: Point[] = [];
  const step = Math.max(1, Math.floor(Math.min(w, h) / 60));
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (data[(y * w + x) * 4 + 3] > 180) pts.push({ x, y });
    }
  }
  if (!pts.length) return [];

  let hull: Point[];
  if (pts.length < 4) {
    hull = pts;
  } else {
    const sorted = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y);
    const cross = (o: Point, a: Point, b: Point) =>
      (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lower: Point[] = [];
    for (const p of sorted) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
        lower.pop();
      }
      lower.push(p);
    }
    const upper: Point[] = [];
    for (let i = sorted.length - 1; i >= 0; i--) {
      const p = sorted[i];
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
        upper.pop();
      }
      upper.push(p);
    }
    lower.pop();
    upper.pop();
    hull = lower.concat(upper);
  }

  while (hull.length > maxPts) {
    hull = hull.filter((_, idx) => idx % 2 === 0);
  }

  return hull.map((p) => ({
    x: (p.x / w - tipX) * (w / h),
    y: p.y / h - tipY,
  }));
}

interface CageField {
  isInside: (x: number, y: number) => boolean;
  nearestInside: (x: number, y: number) => Point;
  constrain: (
    x: number,
    y: number,
    rot: number,
    hull: Point[],
    spriteH: number
  ) => { x: number; y: number; moved: boolean };
  fits: (
    x: number,
    y: number,
    cosR: number,
    sinR: number,
    hull: Point[],
    spriteH: number
  ) => boolean;
  safe: Point;
  visiblePath: (stage: { w: number; h: number }) => Path2D;
  rect: Rect;
}

function buildCageField(img: HTMLImageElement, rect: Rect, res = 3): CageField {
  const gw = Math.max(8, Math.round(rect.w * res));
  const gh = Math.max(8, Math.round(rect.h * res));
  const c = document.createElement("canvas");
  c.width = gw;
  c.height = gh;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.clearRect(0, 0, gw, gh);
  ctx.drawImage(img, 0, 0, gw, gh);
  const data = ctx.getImageData(0, 0, gw, gh).data;
  const total = gw * gh;
  const inside = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    inside[i] = data[i * 4 + 3] > 128 ? 1 : 0;
  }

  const dist2 = (idx: number, tx: number, ty: number) => {
    const x = idx % gw;
    const y = (idx / gw) | 0;
    return (x - tx) * (x - tx) + (y - ty) * (y - ty);
  };

  // Nearest inside point Chamfer pass
  const inX = new Int32Array(total).fill(-1);
  const inY = new Int32Array(total).fill(-1);
  for (let i = 0; i < total; i++) {
    if (inside[i]) {
      inX[i] = i % gw;
      inY[i] = (i / gw) | 0;
    }
  }
  const relaxIn = (cur: number, nb: number) => {
    if (inX[nb] >= 0 && (inX[cur] < 0 || dist2(cur, inX[nb], inY[nb]) < dist2(cur, inX[cur], inY[cur]))) {
      inX[cur] = inX[nb];
      inY[cur] = inY[nb];
    }
  };
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const i = y * gw + x;
      if (x > 0) relaxIn(i, i - 1);
      if (y > 0) relaxIn(i, i - gw);
      if (x > 0 && y > 0) relaxIn(i, i - gw - 1);
      if (x < gw - 1 && y > 0) relaxIn(i, i - gw + 1);
    }
  }
  for (let y = gh - 1; y >= 0; y--) {
    for (let x = gw - 1; x >= 0; x--) {
      const i = y * gw + x;
      if (x < gw - 1) relaxIn(i, i + 1);
      if (y < gh - 1) relaxIn(i, i + gw);
      if (x < gw - 1 && y < gh - 1) relaxIn(i, i + gw + 1);
      if (x > 0 && y < gh - 1) relaxIn(i, i + gw - 1);
    }
  }

  // Nearest outside point pass (to find deepest safe center)
  const outX = new Int32Array(total).fill(-1);
  const outY = new Int32Array(total).fill(-1);
  for (let i = 0; i < total; i++) {
    if (!inside[i]) {
      outX[i] = i % gw;
      outY[i] = (i / gw) | 0;
    }
  }
  const relaxOut = (cur: number, nb: number) => {
    if (outX[nb] >= 0 && (outX[cur] < 0 || dist2(cur, outX[nb], outY[nb]) < dist2(cur, outX[cur], outY[cur]))) {
      outX[cur] = outX[nb];
      outY[cur] = outY[nb];
    }
  };
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const i = y * gw + x;
      if (x > 0) relaxOut(i, i - 1);
      if (y > 0) relaxOut(i, i - gw);
      if (x > 0 && y > 0) relaxOut(i, i - gw - 1);
      if (x < gw - 1 && y > 0) relaxOut(i, i - gw + 1);
    }
  }
  for (let y = gh - 1; y >= 0; y--) {
    for (let x = gw - 1; x >= 0; x--) {
      const i = y * gw + x;
      if (x < gw - 1) relaxOut(i, i + 1);
      if (y < gh - 1) relaxOut(i, i + gw);
      if (x < gw - 1 && y < gh - 1) relaxOut(i, i + gw + 1);
      if (x > 0 && y < gh - 1) relaxOut(i, i + gw - 1);
    }
  }

  let bestIdx = -1;
  let bestDist = -1;
  for (let i = 0; i < total; i++) {
    if (!inside[i]) continue;
    const d = outX[i] < 0 ? 1e9 : dist2(i, outX[i], outY[i]);
    if (d > bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  const safe: Point =
    bestIdx < 0
      ? { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 }
      : { x: rect.x + (bestIdx % gw) / res, y: rect.y + ((bestIdx / gw) | 0) / res };

  const isInside = (x: number, y: number): boolean => {
    const gx = Math.round((x - rect.x) * res);
    const gy = Math.round((y - rect.y) * res);
    return gx >= 0 && gy >= 0 && gx < gw && gy < gh && inside[gy * gw + gx] === 1;
  };

  const nearestInside = (x: number, y: number): Point => {
    const gx = Math.min(Math.max(Math.round((x - rect.x) * res), 0), gw - 1);
    const gy = Math.min(Math.max(Math.round((y - rect.y) * res), 0), gh - 1);
    const idx = gy * gw + gx;
    return inX[idx] < 0
      ? { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 }
      : { x: rect.x + inX[idx] / res, y: rect.y + inY[idx] / res };
  };

  const fits = (
    x: number,
    y: number,
    cosR: number,
    sinR: number,
    hull: Point[],
    spriteH: number
  ): boolean => {
    for (const p of hull) {
      const px = p.x * spriteH;
      const py = p.y * spriteH;
      if (!isInside(x + px * cosR - py * sinR, y + px * sinR + py * cosR)) {
        return false;
      }
    }
    return true;
  };

  const constrain = (
    x: number,
    y: number,
    rot: number,
    hull: Point[],
    spriteH: number
  ) => {
    if (!hull.length) return { x, y, moved: false };
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const origX = x;
    const origY = y;
    for (let iter = 0; iter < 16; iter++) {
      let maxD2 = 0;
      let pushX = 0;
      let pushY = 0;
      for (const p of hull) {
        const px = p.x * spriteH;
        const py = p.y * spriteH;
        const wx = x + px * cosR - py * sinR;
        const wy = y + px * sinR + py * cosR;
        if (isInside(wx, wy)) continue;
        const near = nearestInside(wx, wy);
        const dx = near.x - wx;
        const dy = near.y - wy;
        const d2 = dx * dx + dy * dy;
        if (d2 > maxD2) {
          maxD2 = d2;
          pushX = dx;
          pushY = dy;
        }
      }
      if (!maxD2) break;
      x += pushX;
      y += pushY;
    }

    if (!fits(x, y, cosR, sinR, hull, spriteH)) {
      let lo = 0;
      let hi = 1;
      for (let step = 0; step < 14; step++) {
        const mid = (lo + hi) / 2;
        if (fits(x + (safe.x - x) * mid, y + (safe.y - y) * mid, cosR, sinR, hull, spriteH)) {
          hi = mid;
        } else {
          lo = mid;
        }
      }
      x += (safe.x - x) * hi;
      y += (safe.y - y) * hi;
    }

    return {
      x,
      y,
      moved: Math.abs(x - origX) > 1e-6 || Math.abs(y - origY) > 1e-6,
    };
  };

  const visiblePath = (stage: { w: number; h: number }): Path2D => {
    const rightEdge = new Float64Array(gh);
    for (let y = 0; y < gh; y++) {
      let rx = -1;
      for (let x = gw - 1; x >= 0; x--) {
        if (inside[y * gw + x]) {
          rx = x;
          break;
        }
      }
      rightEdge[y] = rx < 0 ? -1 : rect.x + rx / res;
    }
    let last = rect.x + rect.w;
    for (let y = 0; y < gh; y++) {
      if (rightEdge[y] < 0) rightEdge[y] = last;
      else last = rightEdge[y];
    }
    const first = rightEdge.find((v) => v >= 0) ?? last;
    const path = new Path2D();
    path.moveTo(-600, -600);
    path.lineTo(first, -600);
    for (let y = 0; y < gh; y++) {
      path.lineTo(rightEdge[y], rect.y + y / res);
    }
    path.lineTo(last, stage.h + 600);
    path.lineTo(-600, stage.h + 600);
    path.closePath();
    return path;
  };

  return { isInside, nearestInside, constrain, fits, safe, visiblePath, rect };
}

interface ParticleEmitterConfig {
  rate: number;
  drift: number;
  spread: number;
  rise: number;
  life: number;
  jitter: number;
  hold: number;
  weights: number[];
}

function createParticleEmitter(sprites: RasterSprite[], cfg: ParticleEmitterConfig) {
  interface P {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    max: number;
    idx: number;
    ph: number;
  }
  let list: P[] = [];
  let acc = 0;
  const totalW = cfg.weights.reduce((a, b) => a + b, 0);

  const pickIdx = () => {
    if (!totalW) return 0;
    let r = Math.random() * totalW;
    for (let i = 0; i < cfg.weights.length; i++) {
      r -= cfg.weights[i];
      if (r <= 0) return i;
    }
    return cfg.weights.length - 1;
  };

  return {
    update(dt: number, origin: Point | null) {
      if (origin) {
        acc += cfg.rate * dt;
        while (acc >= 1) {
          const ang =
            -Math.PI / 2 + ((2 * Math.random() - 1) * ((cfg.spread * Math.PI) / 180)) / 2;
          const spd = cfg.drift * (0.55 + 0.9 * Math.random());
          list.push({
            x: origin.x + (2 * Math.random() - 1) * cfg.jitter,
            y: origin.y + (2 * Math.random() - 1) * cfg.jitter,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0,
            max: cfg.life * (0.75 + 0.5 * Math.random()),
            idx: pickIdx(),
            ph: Math.random() * Math.PI * 2,
          });
          acc -= 1;
        }
      } else {
        acc = 0;
      }
      for (const p of list) {
        p.life += dt;
        p.vy -= cfg.rise * dt;
        p.x += (p.vx + 6 * Math.sin(p.ph + 2.6 * p.life)) * dt;
        p.y += p.vy * dt;
      }
      list = list.filter((p) => p.life < p.max);
    },
    draw(ctx: CanvasRenderingContext2D) {
      for (const p of list) {
        const sp = sprites[p.idx];
        if (!sp || !sp.ready) continue;
        const frac = p.life / p.max;
        ctx.globalAlpha = frac < cfg.hold ? 1 : 1 - (frac - cfg.hold) / (1 - cfg.hold);
        ctx.drawImage(sp.canvas, Math.round(p.x - sp.w / 2), Math.round(p.y - sp.h / 2), sp.w, sp.h);
      }
      ctx.globalAlpha = 1;
    },
    clear() {
      list = [];
      acc = 0;
    },
  };
}

export function createAtlasEngine(config: AtlasEngineConfig): AtlasEngineHandle {
  const {
    stageEl,
    canvasEl,
    statueSlotEl,
    poses,
    glowEl,
    glowCoreEl,
    handOffRef,
    handReadyRef,
    sfx,
    callbacks,
  } = config;

  const ctx = canvasEl.getContext("2d")!;
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let destroyed = false;
  let paused = false;
  let rafId = 0;
  let resizeRafId = 0;
  let lastNow = performance.now();
  let stageSize = { w: 1280, h: 800 };
  let artRect: Rect = { x: 400, y: 120, w: 500, h: 500 };
  let screenRect: Rect = { x: 547, y: 165, w: 118, h: 115 };
  let spawnRect: Rect = { x: 668, y: 176, w: 96, h: 92 };
  let isMobileLayout = false;

  const scaleFactor = () => Math.max(0.45, artRect.w / 625);

  const computeScreenRect = (art: Rect): Rect => ({
    x: art.x + SCREEN_NORM.x * art.w,
    y: art.y + SCREEN_NORM.y * art.h,
    w: SCREEN_NORM.w * art.w,
    h: SCREEN_NORM.h * art.h,
  });

  const computeSpawnRect = (art: Rect, scr: Rect): Rect => ({
    x: art.x + (SCREEN_NORM.x + SCREEN_NORM.w) * art.w + 3,
    y: scr.y + 0.1 * scr.h,
    w: 96,
    h: 0.8 * scr.h,
  });

  // Load sprites
  const arrowImg = loadImg("/tv-swarm/cursor-arrow.svg");
  const cageImg = loadImg("/tv-swarm/screen-cage.svg");
  const trappedImg = loadImg("/tv-swarm/cursor-trapped.svg");

  const arrowSprite = createRasterSprite(arrowImg);
  const trappedSprite = createRasterSprite(trappedImg);

  const handImgs: Record<string, HTMLImageElement> = {
    point: loadImg("/tv-swarm/hand-point.svg"),
    grab: loadImg("/tv-swarm/hand-grab.svg"),
    peace: loadImg("/tv-swarm/hand-peace.svg"),
    dapTheirs: loadImg("/dap/start-theirs.png"),
    dapClasp: loadImg("/dap/start-clasp.png"),
    dapRest: loadImg("/pixel/handgrab.svg"),
  };
  const handSprites: Record<string, RasterSprite> = {};
  for (const [k, img] of Object.entries(handImgs)) {
    handSprites[k] = createRasterSprite(img);
  }

  const dapYoursImg = loadImg("/dap/start-yours.png");
  const dapYoursSprite = createRasterSprite(dapYoursImg);

  const hypnoImgs = [1, 2, 3, 4].map((n) => loadImg(`/tv-swarm/hypno-${n}.svg`));
  const hypnoSprites = hypnoImgs.map(createRasterSprite);

  const heartImgs = [1, 2, 3, 4].map((n) => loadImg(`/tv-swarm/heart-${n}.svg`));
  const heartSprites = heartImgs.map(createRasterSprite);

  const sparkImgs = [1, 2].map((n) => loadImg(`/tv-swarm/spark-${n}.svg`));
  const sparkSprites = sparkImgs.map(createRasterSprite);

  const crackImgs = [1, 2, 3].map((n) => loadImg(`/tv-swarm/crack-${n}.svg`));

  const starImgs = Array.from({ length: 13 }, (_, i) => loadImg(`/dap/star-${i + 1}.png`));
  const starSprites = starImgs.map(createRasterSprite);

  const fireImgs: Record<string, HTMLImageElement[]> = {
    clasp: Array.from({ length: 6 }, (_, i) => loadImg(`/dap/clasp-fire-${i + 1}.png`)),
    yours: Array.from({ length: 6 }, (_, i) => loadImg(`/dap/yours-fire-${i + 1}.png`)),
    theirs: Array.from({ length: 6 }, (_, i) => loadImg(`/dap/theirs-fire-${i + 1}.png`)),
    yoursOut: Array.from({ length: 12 }, (_, i) => loadImg(`/dap/yours-out-${i + 1}.png`)),
    claspSurge: Array.from({ length: 9 }, (_, i) => loadImg(`/dap/clasp-surge-${i + 1}.png`)),
  };
  const fireSprites: Record<string, RasterSprite[]> = {};
  for (const [k, list] of Object.entries(fireImgs)) {
    fireSprites[k] = list.map(createRasterSprite);
  }

  const hearts = createParticleEmitter(heartSprites, {
    rate: CFG.heartRate,
    drift: CFG.heartDrift,
    spread: CFG.heartSpread,
    rise: CFG.heartRise,
    life: CFG.heartLife,
    jitter: CFG.heartJitter,
    hold: CFG.heartHold,
    weights: [0.4, 0.3, 0.2, 0.1],
  });

  const sparks = createParticleEmitter(sparkSprites, {
    rate: CFG.sparkRate,
    drift: CFG.sparkDrift,
    spread: CFG.sparkSpread,
    rise: CFG.sparkRise,
    life: CFG.sparkLife,
    jitter: CFG.sparkJitter,
    hold: CFG.sparkHold,
    weights: [0.62, 0.38],
  });

  // Pointer tracking (global window pointer, translated to stage coords)
  let pointerClient: { x: number; y: number; present: boolean } | null = null;
  const onPointerMove = (e: PointerEvent) => {
    pointerClient = { x: e.clientX, y: e.clientY, present: true };
  };
  const onPointerLeave = () => {
    if (pointerClient) pointerClient = { ...pointerClient, present: false };
  };
  const onPointerOut = (e: PointerEvent) => {
    if (
      !e.relatedTarget &&
      (e.clientX <= 0 ||
        e.clientY <= 0 ||
        e.clientX >= window.innerWidth - 1 ||
        e.clientY >= window.innerHeight - 1)
    ) {
      onPointerLeave();
    }
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("pointerleave", onPointerLeave);
  document.addEventListener("pointerout", onPointerOut);
  window.addEventListener("blur", onPointerLeave);

  // Hand expressions state
  let handHeld = false;
  let nearTrapped = false;
  let scrolledAway = false;
  const updateScrollAway = () => {
    scrolledAway = stageEl.getBoundingClientRect().bottom < 0.9 * window.innerHeight;
  };
  window.addEventListener("scroll", updateScrollAway, { passive: true });
  updateScrollAway();

  const pickExpression = () => {
    if (scrolledAway && handSprites.peace) {
      return { sprite: handSprites.peace, upright: true };
    }
    if (handHeld) {
      if (nearTrapped && handSprites.point) {
        return { sprite: handSprites.point, upright: false };
      }
      if (handSprites.grab) {
        return { sprite: handSprites.grab, upright: false };
      }
    }
    return null;
  };

  // Boids flock
  interface Boid {
    x: number;
    y: number;
    vx: number;
    vy: number;
    ph: number;
    fr: number;
    rot: number;
    dir: number;
    band: number;
  }
  let boids: Boid[] = [];
  const gridMap = new Map<number, number[]>();

  const spawnBoid = (
    straggler: boolean,
    zone: Rect = spawnRect,
    dir: number = BASE_DIR,
    band = 0,
    spreadDeg: number = CFG.spread
  ) => {
    const ox = Math.pow(Math.random(), 1.6);
    const oy = Math.random();
    const ang =
      dir +
      ((spreadDeg * Math.PI) / 180) *
        (straggler ? 1.35 : 1) *
        (2 * Math.random() - 1);
    const spd = CFG.speed * (0.72 + 0.62 * Math.random()) * (straggler ? 0.85 : 1);
    const bx = zone.x + ox * zone.w;
    boids.push({
      x: bx,
      y: zone.y + oy * zone.h,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      ph: Math.random() * Math.PI * 2,
      fr: 1.6 + 2.8 * Math.random(),
      rot: ang,
      dir,
      band,
    });
    const pan = stageSize.w > 0 ? (bx / stageSize.w) * 2 - 1 : 0;
    sfx?.playSwarmTick(pan * 0.65);
  };

  const updateBoids = (dt: number, elapsed: number, avoidPtr: Point | null) => {
    for (const bucket of gridMap.values()) bucket.length = 0;
    for (let i = 0; i < boids.length; i++) {
      const b = boids[i];
      const key = hashCell(Math.floor(b.x / 78), Math.floor(b.y / 78), b.band);
      let arr = gridMap.get(key);
      if (!arr) {
        arr = [];
        gridMap.set(key, arr);
      }
      arr.push(i);
    }

    const sepW = CFG.sep / 100;
    const cohW = CFG.cohesion / 100;
    const aliW = CFG.alignment / 100;

    for (let i = 0; i < boids.length; i++) {
      const u = boids[i];
      let sx = 0;
      let sy = 0;
      let ax = 0;
      let ay = 0;
      let cx = 0;
      let cy = 0;
      let count = 0;
      const gx = Math.floor(u.x / 78);
      const gy = Math.floor(u.y / 78);

      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const bucket = gridMap.get(hashCell(gx + dx, gy + dy, u.band));
          if (!bucket) continue;
          for (let j = 0; j < bucket.length; j++) {
            const idx = bucket[j];
            if (idx === i) continue;
            const nb = boids[idx];
            const ox = nb.x - u.x;
            const oy = nb.y - u.y;
            const d2 = ox * ox + oy * oy;
            if (d2 < 6084 && d2 > 0.01) {
              count++;
              ax += nb.vx;
              ay += nb.vy;
              cx += nb.x;
              cy += nb.y;
              const inv = Math.max(d2, 150);
              sx -= (ox / inv) * 260;
              sy -= (oy / inv) * 260;
            }
          }
        }
      }

      if (count) {
        ax = ax / count - u.vx;
        ay = ay / count - u.vy;
        cx = cx / count - u.x;
        cy = cy / count - u.y;
      }

      u.vx += (2.2 * sx * sepW + 1.5 * ax * aliW + 0.35 * cx * cohW + Math.cos(u.dir) * CFG.speed * 2.4) * dt;
      u.vy += (2.2 * sy * sepW + 1.5 * ay * aliW + 0.35 * cy * cohW + Math.sin(u.dir) * CFG.speed * 2.4) * dt;
      u.vx += Math.cos(u.ph + elapsed * u.fr) * CFG.wander * dt * 3;
      u.vy += Math.sin(u.ph + elapsed * u.fr) * CFG.wander * dt * 3;
    }

    if (avoidPtr && CFG.avoid > 0) {
      const r2 = CFG.avoidRadius * CFG.avoidRadius;
      for (const b of boids) {
        const dx = b.x - avoidPtr.x;
        const dy = b.y - avoidPtr.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2 || d2 < 0.01) continue;
        const d = Math.sqrt(d2);
        const force = (1 - d / CFG.avoidRadius) * CFG.avoid;
        b.vx += (dx / d) * force * dt;
        b.vy += (dy / d) * force * dt;
      }
    }

    let write = 0;
    for (let i = 0; i < boids.length; i++) {
      const b = boids[i];
      let spd = Math.hypot(b.vx, b.vy) || 1;
      if (spd > 2.2 * CFG.speed) {
        const k = (2.2 * CFG.speed) / spd;
        b.vx *= k;
        b.vy *= k;
        spd = 2.2 * CFG.speed;
      }
      const nextSpd = spd + (CFG.speed - spd) * (1 - Math.pow(0.0015, dt));
      b.vx = (b.vx / spd) * nextSpd;
      b.vy = (b.vy / spd) * nextSpd;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot = Math.atan2(b.vy, b.vx);
      if (
        b.x > -260 &&
        b.x < stageSize.w + 260 &&
        b.y > -260 &&
        b.y < stageSize.h + 260
      ) {
        boids[write++] = b;
      }
    }
    boids.length = write;

    if (avoidPtr && CFG.avoidHard > 0) {
      for (const b of boids) {
        const dx = b.x - avoidPtr.x;
        const dy = b.y - avoidPtr.y;
        const d = Math.hypot(dx, dy);
        if (d > CFG.avoidRadius || d < 0.001) continue;
        const nx = dx / d;
        const ny = dy / d;
        b.x += nx * (CFG.avoidRadius - d) * CFG.avoidHard;
        b.y += ny * (CFG.avoidRadius - d) * CFG.avoidHard;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          b.vx -= vn * nx;
          b.vy -= vn * ny;
        }
      }
    }
  };

  // Glass crack & shatter system
  interface Fleck {
    x: number;
    y: number;
    vx: number;
    vy: number;
    age: number;
    life: number;
    size: number;
    color: string;
  }
  interface Shard {
    canvas: HTMLCanvasElement;
    x0: number;
    y0: number;
    w: number;
    h: number;
    delay: number;
    vx: number;
    vy: number;
  }

  let glassLevel = 0;
  let glassPhase: "intact" | "shattering" | "broken" = "intact";
  let shatterT = 0;
  let shatterMeta: { s: number; u: number; ox: number; oy: number; ix: number; iy: number } | null = null;
  let shards: Shard[] = [];
  let flecks: Fleck[] = [];
  let brokenSparks: Fleck[] = [];
  let nextSparkTimer = 1.4;
  let justBroke = false;
  let shakeT = 0;
  let shakeDur = 0;
  let shakeMag = 0;
  const shakeOffset: Point = { x: 0, y: 0 };

  const crackTransform = (scr: Rect) => {
    const s = scr.w / 169.495849609375;
    return { s, u: 2 * s, ox: scr.x - 155 * s, oy: scr.y - 733 * s };
  };

  const emitFlecks = (x: number, y: number, u: number, lvl: number) => {
    const count = 5 + 2 * lvl;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.7;
      const spd = (70 + 110 * Math.random()) * (1 + 0.15 * lvl);
      flecks.push({
        x: x + (Math.random() - 0.5) * u * 3,
        y: y + (Math.random() - 0.5) * u * 3,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        age: 0,
        life: 0.32 + 0.16 * Math.random(),
        size: Math.random() < 0.2 ? 2 * u : u,
        color: Math.random() < 0.55 ? "#ffffff" : CRACK_GRAY,
      });
    }
  };

  const startShatter = (
    scr: Rect,
    cage: CageField,
    ct: { s: number; u: number; ox: number; oy: number },
    ix: number,
    iy: number
  ) => {
    glassPhase = "shattering";
    shatterT = 0;
    justBroke = true;
    shatterMeta = { ...ct, ix, iy };
    shards = [];

    const cw = Math.ceil(84.7479248046875) + 1;
    const ch = Math.ceil(82.85832977294922) + 1;
    const tot = cw * ch;
    const mask = new Uint8Array(tot);
    const crackMask = new Uint8Array(tot);

    const crackImg3 = crackImgs[2];
    if (crackImg3 && crackImg3.complete && crackImg3.naturalWidth) {
      const tmp = document.createElement("canvas");
      tmp.width = cw;
      tmp.height = ch;
      const tctx = tmp.getContext("2d", { willReadFrequently: true })!;
      tctx.drawImage(crackImg3, 0, 0, CRACK_BOXES[2].w / 2, CRACK_BOXES[2].h / 2);
      const d = tctx.getImageData(0, 0, cw, ch).data;
      for (let i = 0; i < tot; i++) {
        if (d[i * 4 + 3] > 60) crackMask[i] = 1;
      }
    }

    const toX = (gx: number) => ct.ox + (155 + 2 * gx) * ct.s;
    const toY = (gy: number) => ct.oy + (733 + 2 * gy) * ct.s;

    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        if (cage.isInside(toX(x + 0.5), toY(y + 0.5))) {
          mask[y * cw + x] = 1;
        }
      }
    }

    const cx = 43;
    const cy = 42;
    let maxR = 1;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        if (mask[y * cw + x]) maxR = Math.max(maxR, Math.hypot(x - cx, y - cy));
      }
    }

    const comp = new Int32Array(tot).fill(-1);
    const queue = new Int32Array(tot);
    let compCount = 0;
    for (let i = 0; i < tot; i++) {
      if (!mask[i] || crackMask[i] || comp[i] >= 0) continue;
      let head = 0;
      let tail = 0;
      queue[tail++] = i;
      comp[i] = compCount;
      while (head < tail) {
        const cur = queue[head++];
        const x = cur % cw;
        const y = (cur / cw) | 0;
        const nbs = [
          x > 0 ? cur - 1 : -1,
          x < cw - 1 ? cur + 1 : -1,
          y > 0 ? cur - cw : -1,
          y < ch - 1 ? cur + cw : -1,
        ];
        for (const nb of nbs) {
          if (nb >= 0 && mask[nb] && !crackMask[nb] && comp[nb] < 0) {
            comp[nb] = compCount;
            queue[tail++] = nb;
          }
        }
      }
      compCount++;
    }

    const shardKey = (x: number, y: number, cId: number) =>
      100 * cId +
      10 * (Math.floor(((Math.atan2(y - cy, x - cx) + Math.PI) / (2 * Math.PI)) * 9) % 9) +
      Math.min(3, Math.floor(Math.hypot(x - cx, y - cy) / 14));

    const buckets = new Map<number, number[]>();
    const pushPix = (key: number, x: number, y: number, isCrack: number) => {
      let arr = buckets.get(key);
      if (!arr) {
        arr = [];
        buckets.set(key, arr);
      }
      arr.push(x, y, isCrack);
    };

    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const idx = y * cw + x;
        if (!mask[idx]) continue;
        if (!crackMask[idx]) {
          pushPix(shardKey(x, y, comp[idx]), x, y, 0);
          continue;
        }
        let owner = -1;
        for (let r = 1; r <= 2 && owner < 0; r++) {
          for (let dy = -r; dy <= r && owner < 0; dy++) {
            for (let dx = -r; dx <= r; dx++) {
              const nx = x + dx;
              const ny = y + dy;
              if (nx < 0 || ny < 0 || nx >= cw || ny >= ch) continue;
              const nIdx = ny * cw + nx;
              if (comp[nIdx] >= 0) {
                owner = shardKey(nx, ny, comp[nIdx]);
                break;
              }
            }
          }
        }
        pushPix(owner >= 0 ? owner : -1, x, y, 1);
      }
    }

    for (const pixels of buckets.values()) {
      let minX = 1e9;
      let minY = 1e9;
      let maxX = -1;
      let maxY = -1;
      for (let i = 0; i < pixels.length; i += 3) {
        minX = Math.min(minX, pixels[i]);
        maxX = Math.max(maxX, pixels[i]);
        minY = Math.min(minY, pixels[i + 1]);
        maxY = Math.max(maxY, pixels[i + 1]);
      }
      const sw = maxX - minX + 1;
      const sh = maxY - minY + 1;
      const sc = document.createElement("canvas");
      sc.width = sw;
      sc.height = sh;
      const sctx = sc.getContext("2d")!;
      for (let i = 0; i < pixels.length; i += 3) {
        sctx.fillStyle = pixels[i + 2] ? CRACK_GRAY : "#000000";
        sctx.fillRect(pixels[i] - minX, pixels[i + 1] - minY, 1, 1);
      }
      const x0 = toX(minX);
      const y0 = toY(minY);
      const wPx = sw * ct.u;
      const hPx = sh * ct.u;
      const vxDir = x0 + wPx / 2 - ix;
      const vyDir = y0 + hPx / 2 - iy;
      const dist = Math.hypot(vxDir, vyDir) || 1;
      const normR = Math.hypot((minX + maxX) / 2 - cx, (minY + maxY) / 2 - cy) / maxR;
      shards.push({
        canvas: sc,
        x0,
        y0,
        w: wPx,
        h: hPx,
        delay: 0.12 * normR,
        vx: (vxDir / dist) * (30 + 120 * Math.random()),
        vy: -(20 + 90 * Math.random()) * (1 - normR),
      });
    }
  };

  const resetGlass = () => {
    glassLevel = 0;
    glassPhase = "intact";
    shatterT = 0;
    shatterMeta = null;
    shards = [];
    flecks = [];
    brokenSparks = [];
    justBroke = false;
    shakeT = 0;
    shakeDur = 0;
    shakeMag = 0;
    shakeOffset.x = 0;
    shakeOffset.y = 0;
    callbacks?.onGlassChange?.(0, "intact");
  };

  const tapGlassInternal = (scr: Rect, cage: CageField): "crack" | "shatter" | null => {
    if (glassPhase !== "intact") return null;
    const ct = crackTransform(scr);
    const ix = ct.ox + 241 * ct.s;
    const iy = ct.oy + 817 * ct.s;
    glassLevel += 1;
    const shattered = glassLevel > 3;
    emitFlecks(ix, iy, ct.u, glassLevel);
    shakeMag = shattered ? 5 : 1.6 + 0.6 * glassLevel;
    shakeDur = shattered ? 0.24 : 0.14;
    shakeT = 0;
    if (shattered) {
      startShatter(scr, cage, ct, ix, iy);
      sfx?.playGlassShatter();
      callbacks?.onGlassChange?.(glassLevel, "shattering");
      return "shatter";
    }
    sfx?.playGlassCrack(glassLevel);
    callbacks?.onGlassChange?.(glassLevel, "intact");
    return "crack";
  };

  const blastGlass = (scr: Rect, cage: CageField): boolean => {
    if (glassPhase !== "intact") return false;
    const ct = crackTransform(scr);
    const ix = ct.ox + 241 * ct.s;
    const iy = ct.oy + 817 * ct.s;
    glassLevel = 4;
    emitFlecks(ix, iy, ct.u, glassLevel);
    shakeMag = 7;
    shakeDur = 0.3;
    shakeT = 0;
    startShatter(scr, cage, ct, ix, iy);
    sfx?.playGlassShatter();
    callbacks?.onGlassChange?.(4, "shattering");
    return true;
  };

  // Trapped cursor controller
  type TrappedState = "dormant" | "escaping" | "settling" | "tracking" | "free" | "gone" | "leaving";
  interface TrappedPose {
    state: TrappedState;
    mode: "follow" | "restless";
    x: number;
    y: number;
    vx: number;
    vy: number;
    rot: number;
    impacts: number;
    settleT: number;
    cool: number;
    lastImpact: number;
    wanderT: number;
    target: Point;
    lungeIn: number;
    lunging: number;
    freeT: number;
    exclaim: number;
    climbFrom: Point | null;
    runY: number | null;
    drive: Point | null;
    park: Point | null;
  }

  let cageField: CageField | null = null;
  let visibleClip: Path2D | null = null;
  let trappedHull: Point[] = [];
  let trappedSpriteH = 40;
  let driveHull: Point[] = [];
  let driveSpriteH = 0;
  let hullKey = "";
  let drivePolarKey = "";
  let drivePolarRadii: Float64Array | null = null;

  const trappedPose: TrappedPose = {
    state: "dormant",
    mode: "follow",
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rot: BASE_DIR,
    impacts: 0,
    settleT: 0,
    cool: 0,
    lastImpact: 99,
    wanderT: 0,
    target: { x: 0, y: 0 },
    lungeIn: 3,
    lunging: 0,
    freeT: 0,
    exclaim: 0,
    climbFrom: null,
    runY: null,
    drive: null,
    park: null,
  };

  const constrainTrapped = (): boolean => {
    if (!cageField) return false;
    const res = cageField.constrain(
      trappedPose.x,
      trappedPose.y,
      trappedPose.rot - INTRINSIC,
      trappedHull,
      trappedSpriteH
    );
    trappedPose.x = res.x;
    trappedPose.y = res.y;
    return res.moved;
  };

  const launchTrapped = () => {
    trappedPose.state = "escaping";
    trappedPose.x = screenRect.x + 0.72 * screenRect.w;
    trappedPose.y = screenRect.y + screenRect.h * (0.42 + 0.18 * Math.random());
    trappedPose.vx = Math.cos(BASE_DIR) * CFG.escapeSpeed;
    trappedPose.vy = Math.sin(BASE_DIR) * CFG.escapeSpeed;
    trappedPose.rot = BASE_DIR;
    trappedPose.impacts = 0;
    trappedPose.settleT = 0;
    trappedPose.cool = 0;
  };

  const resetTrapped = () => {
    const cx = screenRect.x + screenRect.w / 2;
    const cy = screenRect.y + screenRect.h / 2;
    trappedPose.state = "dormant";
    trappedPose.mode = "follow";
    trappedPose.freeT = 0;
    trappedPose.exclaim = 0;
    trappedPose.climbFrom = null;
    trappedPose.runY = null;
    trappedPose.drive = null;
    trappedPose.park = null;
    trappedPose.impacts = 0;
    trappedPose.lastImpact = 99;
    trappedPose.cool = 0;
    trappedPose.x = cx;
    trappedPose.y = cy;
    trappedPose.vx = 0;
    trappedPose.vy = 0;
    trappedPose.rot = BASE_DIR;
    trappedPose.target = { x: cx, y: cy };
    trappedPose.lungeIn = 2.4 + 2.2 * Math.random();
    trappedPose.lunging = 0;
  };

  let freeAlertPlayed = false;
  let freeScamperPlayed = false;
  let swarmBurstPlayed = false;

  const breakTrappedFree = () => {
    trappedPose.state = "free";
    trappedPose.freeT = 0;
    freeAlertPlayed = false;
    freeScamperPlayed = false;
    trappedPose.vx = 0;
    trappedPose.vy = 0;
    trappedPose.exclaim = 0;
    trappedPose.climbFrom = null;
    trappedPose.runY = null;
    trappedPose.drive = null;
    trappedPose.park = null;
  };

  const updateTrapped = (dt: number, ptr: { x: number; y: number; present: boolean } | null) => {
    if (!cageField) return;
    if (
      trappedPose.state === "dormant" ||
      trappedPose.state === "gone" ||
      trappedPose.state === "leaving"
    ) {
      return;
    }

    if (trappedPose.state === "free") {
      trappedPose.freeT += dt;
      const r = trappedPose.freeT;
      if (r >= 0.45 && !freeAlertPlayed) {
        freeAlertPlayed = true;
        sfx?.playCursorAlert();
      }
      if (r >= 1.55 && !freeScamperPlayed) {
        freeScamperPlayed = true;
        sfx?.playCursorScamper();
      }
      trappedPose.exclaim =
        r < 0.45
          ? 0
          : r < 0.55
            ? (r - 0.45) / 0.1
            : r < 1.2
              ? 1
              : r < 1.35
                ? 1 - (r - 1.2) / 0.15
                : 0;
      if (r < 0.35) return;
      if (r < 1.15) {
        const look = r < 0.6 ? Math.PI : r < 0.85 ? 0 : Math.PI;
        trappedPose.rot += wrapAngle(trappedPose.rot, look) * (1 - Math.exp(-18 * dt));
        return;
      }
      const rim = {
        x: screenRect.x + 0.14 * screenRect.w,
        y: screenRect.y + 0.9 * screenRect.h,
      };
      const hop = {
        x: screenRect.x - 0.3 * screenRect.w,
        y: screenRect.y + 1.08 * screenRect.h,
      };
      if (r < 1.55) {
        if (!trappedPose.climbFrom) {
          trappedPose.climbFrom = { x: trappedPose.x, y: trappedPose.y };
        }
        const u = (r - 1.15) / 0.4;
        const ease = u * u * (3 - 2 * u);
        trappedPose.x = trappedPose.climbFrom.x + (rim.x - trappedPose.climbFrom.x) * ease;
        trappedPose.y = trappedPose.climbFrom.y + (rim.y - trappedPose.climbFrom.y) * ease;
        const ang = Math.atan2(rim.y - trappedPose.climbFrom.y, rim.x - trappedPose.climbFrom.x);
        trappedPose.rot += wrapAngle(trappedPose.rot, ang) * (1 - Math.exp(-14 * dt));
        return;
      }
      if (r < 1.9) {
        const u = (r - 1.55) / 0.35;
        trappedPose.x = rim.x + (hop.x - rim.x) * u;
        trappedPose.y =
          rim.y + (hop.y - rim.y) * u - Math.sin(u * Math.PI) * screenRect.h * 0.35;
        trappedPose.rot =
          Math.atan2(hop.y - rim.y, hop.x - rim.x) - 0.5 * Math.cos(u * Math.PI);
        return;
      }
      if (trappedPose.runY === null) trappedPose.runY = trappedPose.y;
      trappedPose.x -= 560 * dt;
      trappedPose.y = trappedPose.runY + 1.2 * Math.sin(30 * r);
      trappedPose.rot += wrapAngle(trappedPose.rot, BASE_DIR) * (1 - Math.exp(-12 * dt));
      if (trappedPose.x < -90) trappedPose.state = "gone";
      return;
    }

    trappedPose.lastImpact += dt;

    if (trappedPose.state === "escaping") {
      if (trappedPose.cool > 0) {
        trappedPose.cool -= dt;
        const damp = 1 - Math.pow(0.02, dt);
        trappedPose.vx -= trappedPose.vx * damp;
        trappedPose.vy -= trappedPose.vy * damp;
        trappedPose.x += trappedPose.vx * dt;
        trappedPose.y += trappedPose.vy * dt;
        trappedPose.rot = Math.atan2(trappedPose.vy, trappedPose.vx);
        constrainTrapped();
        if (trappedPose.cool <= 0) {
          const dir = BASE_DIR + (Math.random() - 0.5) * 0.9;
          const spd = CFG.escapeSpeed * (1 - trappedPose.impacts / (CFG.attempts + 1));
          trappedPose.vx = Math.cos(dir) * spd;
          trappedPose.vy = Math.sin(dir) * spd;
        }
        return;
      }
      trappedPose.x += trappedPose.vx * dt;
      trappedPose.y += trappedPose.vy * dt;
      trappedPose.rot = Math.atan2(trappedPose.vy, trappedPose.vx);
      if (constrainTrapped()) {
        trappedPose.impacts += 1;
        trappedPose.lastImpact = 0;
        sfx?.playGlassThud(1.1 - trappedPose.impacts * 0.15);
        trappedPose.vx = -trappedPose.vx * CFG.bounce;
        trappedPose.vy = -trappedPose.vy * CFG.bounce;
        if (trappedPose.impacts >= CFG.attempts) {
          trappedPose.state = "settling";
          trappedPose.settleT = 0;
        } else {
          trappedPose.cool = CFG.recoil;
        }
      }
      return;
    }

    if (trappedPose.state === "settling") {
      trappedPose.settleT += dt;
      const damp = 1 - Math.pow(0.002, dt);
      trappedPose.vx -= trappedPose.vx * damp;
      trappedPose.vy -= trappedPose.vy * damp;
      trappedPose.x += trappedPose.vx * dt;
      trappedPose.y += trappedPose.vy * dt;
      constrainTrapped();
      if (trappedPose.settleT >= CFG.settle) {
        trappedPose.state = "tracking";
        trappedPose.lungeIn = 2.4 + 2.2 * Math.random();
      }
      return;
    }

    if (trappedPose.drive) {
      trappedPose.x = trappedPose.drive.x;
      trappedPose.y = trappedPose.drive.y;
      trappedPose.vx = 0;
      trappedPose.vy = 0;
      const useHull = driveHull.length ? driveHull : trappedHull;
      const useH = driveSpriteH || trappedSpriteH;
      const res = cageField.constrain(trappedPose.x, trappedPose.y, 0, useHull, useH);
      trappedPose.x = res.x;
      trappedPose.y = res.y;
      return;
    }

    if (trappedPose.park) {
      const k = 1 - Math.pow(0.0015, dt);
      trappedPose.x += (trappedPose.park.x - trappedPose.x) * k;
      trappedPose.y += (trappedPose.park.y - trappedPose.y) * k;
      trappedPose.vx = 0;
      trappedPose.vy = 0;
      constrainTrapped();
      return;
    }

    const hasPtr = Boolean(ptr && ptr.present);
    trappedPose.mode = hasPtr ? "follow" : "restless";
    let tx: number;
    let ty: number;
    let targetRot: number;
    let followSpd: number = CFG.followSpeed;

    if (hasPtr && ptr) {
      const insidePt = cageField.isInside(ptr.x, ptr.y)
        ? { x: ptr.x, y: ptr.y }
        : cageField.nearestInside(ptr.x, ptr.y);
      tx = insidePt.x;
      ty = insidePt.y;
      targetRot = Math.atan2(ptr.y - trappedPose.y, ptr.x - trappedPose.x);
    } else if (trappedPose.lunging > 0) {
      trappedPose.lunging -= dt;
      trappedPose.vx = Math.cos(trappedPose.rot) * CFG.escapeSpeed * 0.8;
      trappedPose.vy = Math.sin(trappedPose.rot) * CFG.escapeSpeed * 0.8;
      trappedPose.x += trappedPose.vx * dt;
      trappedPose.y += trappedPose.vy * dt;
      if (constrainTrapped()) {
        trappedPose.lunging = 0;
        sfx?.playGlassThud(0.75);
        trappedPose.lungeIn = CFG.lungeEvery * (0.6 + 0.9 * Math.random());
      }
      return;
    } else {
      trappedPose.wanderT -= dt;
      trappedPose.lungeIn -= dt;
      if (
        trappedPose.wanderT <= 0 ||
        Math.hypot(trappedPose.target.x - trappedPose.x, trappedPose.target.y - trappedPose.y) < 5
      ) {
        let found = false;
        for (let k = 0; k < 12; k++) {
          const rx = screenRect.x + screenRect.w * (0.1 + 0.8 * Math.random());
          const ry = screenRect.y + screenRect.h * (0.1 + 0.8 * Math.random());
          if (
            cageField.isInside(rx, ry) &&
            Math.hypot(rx - trappedPose.x, ry - trappedPose.y) > 0.22 * screenRect.w
          ) {
            trappedPose.target = { x: rx, y: ry };
            found = true;
            break;
          }
        }
        if (!found) {
          trappedPose.target = {
            x: screenRect.x + screenRect.w / 2,
            y: screenRect.y + screenRect.h / 2,
          };
        }
        trappedPose.wanderT = 0.7 + 1.5 * Math.random();
      }
      if (trappedPose.lungeIn <= 0) {
        trappedPose.lunging = 0.55;
        trappedPose.rot = BASE_DIR + (Math.random() - 0.5) * 1.1;
        return;
      }
      tx = trappedPose.target.x;
      ty = trappedPose.target.y;
      targetRot =
        Math.hypot(tx - trappedPose.x, ty - trappedPose.y) < 6
          ? trappedPose.rot
          : Math.atan2(ty - trappedPose.y, tx - trappedPose.x);
      followSpd = CFG.idleSpeed;
    }

    const posAlpha = 1 - Math.exp(-followSpd * dt);
    trappedPose.x += (tx - trappedPose.x) * posAlpha;
    trappedPose.y += (ty - trappedPose.y) * posAlpha;
    const rotAlpha = 1 - Math.exp(-CFG.turnSpeed * dt);
    trappedPose.rot += wrapAngle(trappedPose.rot, targetRot) * rotAlpha;
    constrainTrapped();
  };

  // Fiery Dap-Up handshake state machine
  const dapSteps = reducedMotion
    ? DAP_TIMELINE.filter(([name]) => DAP_REDUCED_KEEP.has(name))
    : DAP_TIMELINE;
  let dapPhase = "idle";
  let dapT = 0;
  let dapIdx = -1;
  let dapClock = 0;
  let dapCoolT = 0;
  let dapSurgeT = -1;
  let dapShudderT = -1;
  const dapGripOffset: Point = { x: 0, y: 0 };
  let dapPrevPtr: Point | null = null;
  let dapGlideP = 0;
  let dapSnapP = 0;
  let dapSpot: Point | null = null;
  let dapFrom: Point | null = null;
  let dapHisStart: Point | null = null;
  let dapYours: Point | null = null;

  const dapReset = () => {
    dapPhase = "idle";
    dapT = 0;
    dapIdx = -1;
    dapSpot = null;
    dapFrom = null;
    dapHisStart = null;
    dapYours = null;
    dapCoolT = 0;
    dapSurgeT = -1;
    dapShudderT = -1;
    dapSnapP = 0;
    dapGlideP = 0;
    dapGripOffset.x = 0;
    dapGripOffset.y = 0;
  };

  const dapAdvance = () => {
    dapIdx += 1;
    dapT = 0;
    dapPhase = dapIdx < dapSteps.length ? dapSteps[dapIdx][0] : "burning";
    if (dapPhase === "glide") {
      sfx?.playDapWindup();
    } else if (dapPhase === "star") {
      sfx?.playDapStar();
    } else if (dapPhase === "hold") {
      dapShudderT = 0;
      sfx?.playDapExplosion();
    } else if (dapPhase === "reveal") {
      dapShudderT = 0;
    }
  };

  const dapGetPark = (): Point | null => {
    if (!dapSpot) return null;
    const sc = scaleFactor();
    const rear = { x: dapSpot.x + CFG.dapRearX * sc, y: dapSpot.y - CFG.dapRearY * sc };
    if (dapPhase === "glide") {
      if (!dapHisStart) return rear;
      return {
        x: dapHisStart.x + (rear.x - dapHisStart.x) * dapGlideP,
        y: dapHisStart.y + (rear.y - dapHisStart.y) * dapGlideP,
      };
    }
    if (dapPhase === "brace" || dapPhase === "star") return rear;
    if (dapPhase === "meet") {
      const rx = (CFG.dapRearX + (CFG.dapGapX - CFG.dapRearX) * dapSnapP) * sc;
      const ry = (CFG.dapRearY + (CFG.dapGapY - CFG.dapRearY) * dapSnapP) * sc;
      return { x: dapSpot.x + rx, y: dapSpot.y - ry };
    }
    if (dapPhase === "hold") {
      return { x: dapSpot.x + CFG.dapGapX * sc, y: dapSpot.y - CFG.dapGapY * sc };
    }
    return { x: dapSpot.x + dapGripOffset.x, y: dapSpot.y + dapGripOffset.y };
  };

  const dapGetFire = () => {
    if (reducedMotion) return null;
    if (dapPhase === "reveal" || dapPhase === "burning") {
      return {
        clasp: true,
        yours: 0,
        surge:
          dapSurgeT >= 0 && dapSurgeT < CFG.dapSurge
            ? dapSurgeT / Math.max(1, CFG.dapSurge)
            : null,
        out: null as number | null,
      };
    }
    if (!DAP_POST.has(dapPhase)) return null;
    if (dapPhase === "parting") {
      const frac = Math.min(1, dapCoolT / Math.max(1, CFG.dapCool));
      return { clasp: false, yours: 1 - frac * frac * frac, surge: null, out: frac };
    }
    return { clasp: false, yours: 0, surge: null, out: null as number | null };
  };

  const dapUpdate = (
    dtMs: number,
    input: {
      handHeld: boolean;
      pointer: Point | null;
      present: boolean;
      spot: Point;
      lead: boolean;
      his?: Point;
    }
  ) => {
    const sc = scaleFactor();
    const radius = CFG.dapRadius * sc;
    dapClock += dtMs;
    if (dapSurgeT >= 0) {
      dapSurgeT += dtMs;
      const maxD = Math.max(CFG.dapSurge, CFG.dapThrobMs);
      if (dapSurgeT >= maxD || (dapPhase !== "burning" && dapPhase !== "reveal")) {
        dapSurgeT = -1;
      }
    }
    if (dapShudderT >= 0) {
      dapShudderT += dtMs;
      if (dapShudderT >= CFG.dapShudderMs) dapShudderT = -1;
    }
    if (dapPhase === "done") return;

    const prevPtr = dapPrevPtr;
    dapPrevPtr = input.pointer ? { ...input.pointer } : null;

    if (
      !DAP_COMMITTED.has(dapPhase) &&
      !DAP_POST.has(dapPhase) &&
      (!input.handHeld || !input.present || !input.pointer)
    ) {
      dapReset();
      return;
    }

    if (dapPhase !== "idle") {
      dapSpot = { ...input.spot };
    }
    dapT += dtMs;
    const followK = 1 - Math.exp(-CFG.followSpeed * (dtMs / 1000));

    if (dapPhase === "idle") {
      if (input.pointer) {
        dapYours = { ...input.pointer };
        if (Math.hypot(input.pointer.x - input.spot.x, input.pointer.y - input.spot.y) < radius) {
          dapSpot = { ...input.spot };
          dapFrom = { ...input.pointer };
          dapHisStart = input.his ? { ...input.his } : null;
          dapIdx = -1;
          dapAdvance();
        }
      }
      return;
    }

    if ((dapPhase === "glide" || dapPhase === "meet") && dapSpot && dapFrom) {
      const isGlide = dapPhase === "glide";
      const dur = isGlide ? CFG.dapGlide : CFG.dapSnap;
      const u = Math.min(1, dapT / Math.max(1, dur));
      const ease = isGlide ? 1 - Math.pow(1 - u, 3) : u * u;
      if (isGlide) dapGlideP = ease;
      else dapSnapP = ease;
      const ox = (isGlide ? CFG.dapRearX : CFG.dapGapX) * sc;
      const oy = (isGlide ? CFG.dapRearY : CFG.dapGapY) * sc;
      const dest = { x: dapSpot.x - ox, y: dapSpot.y + oy };
      dapYours = {
        x: dapFrom.x + (dest.x - dapFrom.x) * ease,
        y: dapFrom.y + (dest.y - dapFrom.y) * ease,
      };
      if (u >= 1) {
        dapFrom = { ...dapYours };
        dapAdvance();
      }
      return;
    }

    if (DAP_POST.has(dapPhase) && dapSpot) {
      if (!input.handHeld && dapPhase === "burning") {
        dapPhase = "parting";
        dapT = 0;
        dapCoolT = 0;
        dapSurgeT = -1;
        sfx?.playFireCool();
      }
      if (!input.handHeld && dapPhase === "rejoin") {
        dapPhase = "rest";
        dapT = 0;
        dapYours = null;
      }
      const dist = input.pointer
        ? Math.hypot(input.pointer.x - dapSpot.x, input.pointer.y - dapSpot.y)
        : 0;
      const lerpYours = (k: number) => {
        if (input.pointer && dapYours) {
          dapYours.x += (input.pointer.x - dapYours.x) * k;
          dapYours.y += (input.pointer.y - dapYours.y) * k;
        }
      };

      if (
        input.handHeld &&
        input.pointer &&
        dapPhase !== "burning" &&
        dapPhase !== "rejoin" &&
        dist < radius * CFG.dapRejoin
      ) {
        if (!dapYours) dapYours = { ...input.pointer };
        dapFrom = { ...dapYours };
        dapT = 0;
        dapPhase = "rejoin";
        return;
      }

      if (dapPhase === "rejoin" && dapFrom) {
        const u = Math.min(1, dapT / Math.max(1, CFG.dapMeet));
        const ease = 1 - Math.pow(1 - u, 3);
        const dest = { x: dapSpot.x - CFG.dapGapX * sc, y: dapSpot.y + CFG.dapGapY * sc };
        dapYours = {
          x: dapFrom.x + (dest.x - dapFrom.x) * ease,
          y: dapFrom.y + (dest.y - dapFrom.y) * ease,
        };
        if (u >= 1) {
          dapPhase = "burning";
          dapT = 0;
          dapSurgeT = 0;
          dapShudderT = 0;
          sfx?.playFireSurge();
        }
        return;
      }

      if (dapPhase === "burning") {
        if (input.pointer && prevPtr) {
          dapGripOffset.x += (input.pointer.x - prevPtr.x) * CFG.dapGripTake;
          dapGripOffset.y += (input.pointer.y - prevPtr.y) * CFG.dapGripTake;
        }
        const back = 1 - Math.exp(-CFG.dapGripBack * (dtMs / 1000));
        dapGripOffset.x -= dapGripOffset.x * back;
        dapGripOffset.y -= dapGripOffset.y * back;
        const mag = Math.hypot(dapGripOffset.x, dapGripOffset.y);
        const maxGrip = CFG.dapGrip * sc;
        if (mag > maxGrip) {
          dapGripOffset.x *= maxGrip / mag;
          dapGripOffset.y *= maxGrip / mag;
        }
        if (dapT > CFG.dapBurnMin && input.pointer && dist > radius * CFG.dapBreak) {
          dapYours = { x: dapSpot.x + dapGripOffset.x, y: dapSpot.y + dapGripOffset.y };
          dapGripOffset.x = 0;
          dapGripOffset.y = 0;
          dapPhase = "parting";
          dapT = 0;
          dapCoolT = 0;
          sfx?.playFireCool();
        }
        return;
      }

      if (dapPhase === "parting") {
        dapCoolT += dtMs;
        lerpYours(input.lead ? 1 : followK);
        if (dapCoolT > CFG.dapCool) {
          dapPhase = "back";
          dapT = 0;
        }
      } else if (dapPhase === "back") {
        lerpYours(1);
        if (dapT > CFG.dapBack) {
          dapPhase = "rest";
          dapT = 0;
          dapYours = null;
        }
      }
      return;
    }

    if (dapIdx >= 0 && dapIdx < dapSteps.length && dapT >= CFG[dapSteps[dapIdx][1]]) {
      dapAdvance();
    }
  };

  // Autonomous mobile/button tap-hand conductor
  let tapPhase: "done" | "down" | "wait" | "dive" | "play" | "burn" | "break" | "home" = "done";
  let tapT = 0;
  let tapNest: Point | null = null;
  let tapAim: Point | null = null;
  let tapBreakPt: Point | null = null;
  const tapPos: Point = { x: 0, y: 0 };
  let tapBobY = 0;
  let tapAlpha = 0;
  let tapExtraBurn = 0;
  let tapSawSurge = false;

  const tapStart = (from: Point, spot: Point): boolean => {
    if (tapPhase !== "done") return false;
    const sc = scaleFactor();
    tapNest = { ...from };
    tapPos.x = from.x;
    tapPos.y = from.y;
    const dx = spot.x - from.x;
    const dy = spot.y - from.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const over = CFG.tapOver * sc;
    tapAim = { x: spot.x + (dx / dist) * over, y: spot.y + (dy / dist) * over };
    tapBreakPt = { x: spot.x - CFG.tapBreakX * sc, y: spot.y + CFG.tapBreakY * sc };
    tapPhase = "down";
    tapT = 0;
    tapBobY = 0;
    tapAlpha = 0;
    tapExtraBurn = 0;
    tapSawSurge = false;
    return true;
  };

  const tapStop = () => {
    tapPhase = "done";
    tapT = 0;
    tapBobY = 0;
    tapAlpha = 0;
    tapNest = null;
    tapAim = null;
    tapBreakPt = null;
  };

  const tapUpdate = (
    dtMs: number,
    info: { spot: Point; taken: boolean; burning: boolean; parted: boolean; ready: boolean; surge: boolean }
  ) => {
    if (tapPhase === "done") return;
    const sc = scaleFactor();
    const smooth = (u: number) => u * u * (3 - 2 * u);
    const lerp = (a: Point, b: Point, u: number) => {
      tapPos.x = a.x + (b.x - a.x) * u;
      tapPos.y = a.y + (b.y - a.y) * u;
    };
    tapT += dtMs;
    if (info.surge && !tapSawSurge) {
      tapSawSurge = true;
      tapExtraBurn = CFG.dapSurge;
    }
    if (!tapNest || !tapAim || !tapBreakPt) {
      tapStop();
      return;
    }
    if (tapPhase === "down") {
      const u = Math.min(1, tapT / CFG.tapDown);
      lerp(tapNest, tapAim, smooth(u));
      tapAlpha = Math.min(1, tapT / CFG.tapFade);
      if (u >= 1) {
        tapPhase = "wait";
        tapT = 0;
      }
    } else if (tapPhase === "wait") {
      tapPos.x = tapAim.x;
      tapPos.y = tapAim.y;
      tapBobY = Math.sin((tapT / CFG.tapBobMs) * Math.PI * 2) * (CFG.tapBob * sc);
      if (info.ready || tapT > CFG.tapWaitMax) {
        tapPhase = "dive";
        tapT = 0;
        tapBobY = 0;
      }
    } else if (tapPhase === "dive") {
      const u = Math.min(1, tapT / CFG.tapDive);
      lerp(tapAim, info.spot, u * u);
      if (info.taken) {
        tapPhase = "play";
        tapT = 0;
      } else if (u >= 1) {
        tapPhase = "home";
        tapT = 0;
      }
    } else if (tapPhase === "play") {
      tapPos.x = info.spot.x;
      tapPos.y = info.spot.y;
      if (!info.taken) {
        tapPhase = "home";
        tapT = 0;
      } else if (info.burning) {
        tapPhase = "burn";
        tapT = 0;
      }
    } else if (tapPhase === "burn") {
      tapPos.x = info.spot.x;
      tapPos.y = info.spot.y;
      if (!info.taken) {
        tapPhase = "home";
        tapT = 0;
      } else if (tapT > CFG.tapBurn + tapExtraBurn) {
        tapPhase = "break";
        tapT = 0;
      }
    } else if (tapPhase === "break") {
      const u = Math.min(1, tapT / CFG.tapBreak);
      lerp(info.spot, tapBreakPt, 1 - Math.pow(1 - u, 3));
      if (u >= 1) {
        tapPhase = "home";
        tapT = 0;
      }
    } else if (tapPhase === "home") {
      const u = Math.min(1, tapT / CFG.tapHome);
      lerp(tapBreakPt, tapNest, smooth(u));
      if (info.parted || tapT > CFG.tapHome + 600) {
        tapStop();
      }
    }
  };

  // Pose crossfade controller
  let currentPose: StatuePose = "bowed";
  let overridePose: StatuePose | null = null;
  let dapBlasted = false;
  let touching = false;
  let dapReachBlend = 0;
  let dapApproaching = false;
  let elapsed = 0;
  let mainSpawnAcc = 0;
  let secondSpawnAcc = 0;
  let stragglerTimes: number[] = [];
  let hypnoFrame = 0;
  let hypnoAcc = 0;
  let lastShakeStr = "";
  let lastWhiteKey = "";
  const glowSizeCache = new WeakMap<HTMLElement, number>();

  const ensurePoseSrc = (pose: StatuePose) => {
    const el = poses[pose];
    if (!el || el.getAttribute("src")) return;
    el.src = `/tv-swarm/statue-${pose}.webp`;
  };

  const setPose = (next: StatuePose) => {
    if (next === currentPose || !poses[next]) return;
    const prevEl = poses[currentPose];
    const nextEl = poses[next];
    if (!prevEl || !nextEl) return;

    if (
      next === "broken" ||
      currentPose === "broken" ||
      next === "wreck" ||
      currentPose === "wreck"
    ) {
      if (next === "broken" || next === "wreck") {
        ensurePoseSrc(next);
        if (!(nextEl.complete && nextEl.naturalWidth)) return;
      }
      for (const el of Object.values(poses)) {
        if (!el) continue;
        el.style.transition = "none";
        el.style.opacity = el === nextEl ? "1" : "0";
        el.style.zIndex = "0";
      }
      currentPose = next;
      callbacks?.onPoseChange?.(next);
      return;
    }

    nextEl.style.transition = "none";
    nextEl.style.zIndex = "0";
    nextEl.style.opacity = "1";
    prevEl.style.zIndex = "1";
    void nextEl.offsetWidth;
    prevEl.style.transition = `opacity ${CFG.headFade}ms linear`;
    prevEl.style.opacity = "0";
    const oldPose = currentPose;
    currentPose = next;
    callbacks?.onPoseChange?.(next);
    window.setTimeout(() => {
      if (currentPose === next && poses[oldPose]) {
        poses[oldPose]!.style.zIndex = "0";
      }
    }, CFG.headFade + 20);
  };

  const rebuildCage = (force = false) => {
    if (!cageImg.complete || !cageImg.naturalWidth || (cageField && !force)) return;
    const nextScr = computeScreenRect(artRect);
    spawnRect = computeSpawnRect(artRect, nextScr);
    if (
      cageField &&
      nextScr.x === screenRect.x &&
      nextScr.y === screenRect.y &&
      nextScr.w === screenRect.w &&
      nextScr.h === screenRect.h
    ) {
      visibleClip = cageField.visiblePath(stageSize);
      return;
    }
    const prevScr = screenRect;
    const hadActive = trappedPose.state !== "dormant";
    screenRect = nextScr;
    cageField = buildCageField(cageImg, screenRect, 3);
    visibleClip = cageField.visiblePath(stageSize);
    hullKey = "";
    drivePolarKey = "";
    if (hadActive && prevScr.w > 0 && prevScr.h > 0) {
      const sx = screenRect.w / prevScr.w;
      const sy = screenRect.h / prevScr.h;
      const mapX = (x: number) => screenRect.x + (x - prevScr.x) * sx;
      const mapY = (y: number) => screenRect.y + (y - prevScr.y) * sy;
      trappedPose.x = mapX(trappedPose.x);
      trappedPose.y = mapY(trappedPose.y);
      trappedPose.target = { x: mapX(trappedPose.target.x), y: mapY(trappedPose.target.y) };
      if (trappedPose.climbFrom) {
        trappedPose.climbFrom = {
          x: mapX(trappedPose.climbFrom.x),
          y: mapY(trappedPose.climbFrom.y),
        };
      }
      if (trappedPose.runY !== null) {
        trappedPose.runY = mapY(trappedPose.runY);
      }
      trappedPose.drive = null;
      trappedPose.park = null;
    }
  };

  const layout = () => {
    const stageRect = stageEl.getBoundingClientRect();
    const slotRect = statueSlotEl.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height || !slotRect.width || !slotRect.height) return;

    stageSize = { w: stageRect.width, h: stageRect.height };
    isMobileLayout = window.innerWidth < 900;

    const side = Math.min(slotRect.width, slotRect.height);
    artRect = {
      x: slotRect.left - stageRect.left + (slotRect.width - side) / 2,
      y: slotRect.top - stageRect.top + (slotRect.height - side) / 2,
      w: side,
      h: side,
    };

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasEl.width = Math.max(1, Math.round(stageSize.w * dpr));
    canvasEl.height = Math.max(1, Math.round(stageSize.h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    arrowSprite.invalidate();
    trappedSprite.invalidate();
    rebuildCage(true);
  };

  const replay = () => {
    resetGlass();
    dapReset();
    tapStop();
    sfx?.setFireLoop(false);
    dapBlasted = false;
    swarmBurstPlayed = false;
    freeAlertPlayed = false;
    freeScamperPlayed = false;
    overridePose = null;
    boids = [];
    resetTrapped();
    hearts.clear();
    sparks.clear();
    touching = false;
    dapReachBlend = 0;
    dapApproaching = false;
    mainSpawnAcc = 0;
    secondSpawnAcc = 0;
    const baseT = CFG.stream + CFG.fade + CFG.gap;
    stragglerTimes = [0, 0.27, 0.51, 0.72, 0.93].map(
      (u) => baseT + u * CFG.tail + 0.18 * Math.random()
    );
    elapsed = 0;
    for (const [k, el] of Object.entries(poses)) {
      if (!el) continue;
      el.style.transition = "none";
      el.style.opacity = k === "bowed" ? "1" : "0";
      el.style.zIndex = "0";
    }
    currentPose = "bowed";
    callbacks?.onPoseChange?.("bowed");
    callbacks?.onWhiteoutChange?.(null);
  };

  const settle = () => {
    boids = [];
    hearts.clear();
    sparks.clear();
    stragglerTimes = [];
    mainSpawnAcc = 0;
    secondSpawnAcc = 0;
    elapsed = totalIntroTime();
    rebuildCage();
    launchTrapped();
    trappedPose.state = "tracking";
    setPose("forward");
  };

  const drawCursorSprite = (
    sp: RasterSprite,
    x: number,
    y: number,
    rot: number,
    scale = 1
  ) => {
    if (!sp.ready) return;
    const w = sp.w * scale;
    const h = sp.h * scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot - INTRINSIC);
    ctx.drawImage(sp.canvas, -TIP.tipX * w, -TIP.tipY * h, w, h);
    ctx.restore();
  };

  const drawAnchored = (
    sp: RasterSprite | undefined,
    kind: string,
    x: number,
    y: number,
    alpha = 1
  ) => {
    if (!sp || !sp.ready || alpha <= 0) return;
    const [ax, ay] = SPRITE_ANCHOR[kind] ?? [0.5, 0.5];
    if (alpha < 1) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(sp.canvas, x - ax * sp.w, y - ay * sp.h, sp.w, sp.h);
      ctx.restore();
    } else {
      ctx.drawImage(sp.canvas, x - ax * sp.w, y - ay * sp.h, sp.w, sp.h);
    }
  };

  const dapSpotPos = (): Point => ({
    x: screenRect.x + CFG.dapSpotX * screenRect.w,
    y: screenRect.y + CFG.dapSpotY * screenRect.h,
  });

  const frame = (now: number) => {
    if (destroyed) return;
    const dt = Math.min((now - lastNow) / 1000, 0.033);
    lastNow = now;

    if (!paused) {
      elapsed += dt;

      if (!swarmBurstPlayed && elapsed >= 0.06 && !reducedMotion) {
        swarmBurstPlayed = true;
        sfx?.playSwarmBurst();
      }

      // Spawn boids
      const dir = isMobileLayout ? MOBILE_ESCAPE_DIR : BASE_DIR;
      const spreadDeg = isMobileLayout ? 24 : CFG.spread;
      const rateScale = isMobileLayout ? CFG.mobileRate / Math.max(1, CFG.rate) : 1;
      mainSpawnAcc += spawnRateAt(elapsed) * rateScale * dt;
      while (mainSpawnAcc >= 1) {
        spawnBoid(false, spawnRect, dir, 0, spreadDeg);
        mainSpawnAcc -= 1;
      }

      if (isMobileLayout) {
        const secondZone: Rect = {
          x: -100,
          y: stageSize.h * 0.185,
          w: 90,
          h: stageSize.h * 0.13,
        };
        const lagT = elapsed - CFG.secondLag;
        if (lagT > 0) {
          secondSpawnAcc += (spawnRateAt(lagT) / Math.max(1, CFG.rate)) * CFG.secondRate * dt;
        }
        while (secondSpawnAcc >= 1) {
          spawnBoid(false, secondZone, MOBILE_BACK_DIR, 1, 20);
          secondSpawnAcc -= 1;
        }
      } else {
        secondSpawnAcc = 0;
      }

      for (let i = stragglerTimes.length - 1; i >= 0; i--) {
        if (elapsed > stragglerTimes[i]) {
          spawnBoid(true, spawnRect, dir, 0, spreadDeg);
          stragglerTimes.splice(i, 1);
        }
      }

      rebuildCage();
      if (cageField && elapsed >= totalIntroTime() && trappedPose.state === "dormant") {
        launchTrapped();
      }

      if (trappedPose.drive && hypnoSprites.length) {
        hypnoAcc += dt;
        while (hypnoAcc >= 1 / 9) {
          hypnoAcc -= 1 / 9;
          hypnoFrame += 1;
        }
      } else {
        hypnoAcc = 0;
        hypnoFrame = 0;
      }

      const autoPose: StatuePose =
        elapsed < 0.45
          ? "bowed"
          : elapsed < totalIntroTime() + CFG.faceDelay
            ? "up"
            : "forward";
      setPose(overridePose ?? autoPose);

      // Dap + autonomous mobile tap-hand update
      const spot = dapSpotPos();
      const tapActive = tapPhase !== "done";
      const dapFireNow = dapGetFire();

      if (tapActive) {
        tapUpdate(dt * 1000, {
          spot,
          taken: Boolean(dapYours && dapPhase !== "idle" && dapPhase !== "done"),
          burning: dapPhase === "burning",
          parted: dapPhase === "rest" || dapPhase === "done",
          ready: dapReachBlend >= 1,
          surge: Boolean(dapFireNow && dapFireNow.surge !== null),
        });
        handHeld = tapPhase !== "done" && tapPhase !== "break" && tapPhase !== "home";
      }

      // Compute pointer in stage space
      let stagePtr: { x: number; y: number; present: boolean } | null = null;
      if (tapPhase !== "done") {
        stagePtr = { x: tapPos.x, y: tapPos.y + tapBobY, present: true };
      } else if (pointerClient) {
        const sr = stageEl.getBoundingClientRect();
        stagePtr = {
          x: pointerClient.x - sr.left,
          y: pointerClient.y - sr.top,
          present: pointerClient.present,
        };
      }

      const dapOfferPtr =
        tapPhase === "done" || (tapPhase !== "down" && tapPhase !== "wait") ? stagePtr : null;

      updateBoids(dt, elapsed, tapPhase === "done" && stagePtr?.present ? stagePtr : null);
      if (glassPhase !== "shattering") {
        updateTrapped(dt, stagePtr);
      }

      // Trigger blast on whiteout/reveal
      if (!dapBlasted && (dapPhase === "white" || dapPhase === "reveal") && cageField) {
        ensurePoseSrc("wreck");
        dapBlasted = blastGlass(screenRect, cageField);
      }

      // Update glass shatter & sparks
      let glassBrokeNow = false;
      let shatterDoneNow = false;
      if (justBroke) {
        glassBrokeNow = true;
        justBroke = false;
      }
      if (shakeT < shakeDur) {
        shakeT += dt;
        const mag = shakeMag * Math.max(0, 1 - shakeT / shakeDur);
        shakeOffset.x = Math.round((2 * Math.random() - 1) * mag);
        shakeOffset.y = Math.round((2 * Math.random() - 1) * mag * 0.6);
      } else {
        shakeOffset.x = 0;
        shakeOffset.y = 0;
      }
      for (let i = flecks.length - 1; i >= 0; i--) {
        const f = flecks[i];
        f.age += dt;
        f.vy += 900 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.age >= f.life) flecks.splice(i, 1);
      }
      if (glassPhase === "shattering") {
        shatterT += dt;
        if (shatterT >= 0.85) {
          glassPhase = "broken";
          shards = [];
          shatterDoneNow = true;
          nextSparkTimer = 1.2;
          callbacks?.onGlassChange?.(glassLevel, "broken");
        }
      }
      if (glassPhase === "broken") {
        nextSparkTimer -= dt;
        if (nextSparkTimer <= 0) {
          const u = crackTransform(screenRect).u;
          const anchors = [
            [0.3, 0.64],
            [0.62, 0.72],
            [0.48, 0.58],
          ];
          const [ax, ay] = anchors[(Math.random() * anchors.length) | 0];
          const sx = screenRect.x + screenRect.w * ax;
          const sy = screenRect.y + screenRect.h * ay;
          brokenSparks.push({
            x: sx,
            y: sy,
            vx: 0,
            vy: 0,
            age: 0,
            life: 0.08,
            size: 2 * u,
            color: SPARK_COLORS[0],
          });
          const cnt = 3 + ((Math.random() * 3) | 0);
          for (let i = 0; i < cnt; i++) {
            brokenSparks.push({
              x: sx,
              y: sy,
              vx: (Math.random() - 0.5) * 120,
              vy: -(20 + 70 * Math.random()),
              age: 0,
              life: 0.2 + 0.14 * Math.random(),
              size: u,
              color: SPARK_COLORS[i % 2],
            });
          }
          nextSparkTimer = 2.4 + 2.8 * Math.random();
          sfx?.playElectricSpark();
        }
        for (let i = brokenSparks.length - 1; i >= 0; i--) {
          const sp = brokenSparks[i];
          sp.age += dt;
          sp.vy += 500 * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          if (sp.age >= sp.life) brokenSparks.splice(i, 1);
        }
      }

      if (glassBrokeNow) {
        overridePose = dapBlasted ? "wreck" : "broken";
        ensurePoseSrc(overridePose);
        setPose(overridePose);
      }
      if (shatterDoneNow && trappedPose.state !== "gone" && !dapBlasted) {
        breakTrappedFree();
      }

      // Hearts & dap state updates
      let heartOrigin: Point | null = null;
      if (
        trappedPose.state === "tracking" &&
        !trappedPose.drive &&
        stagePtr?.present
      ) {
        const dist = Math.hypot(stagePtr.x - trappedPose.x, stagePtr.y - trappedPose.y);
        const hRange = touching ? 1.7 * CFG.heartRange : CFG.heartRange;
        const inDap = handHeld && dapPhase !== "idle";
        if (dist < hRange && !inDap) {
          touching = true;
          heartOrigin = {
            x: (stagePtr.x + trappedPose.x) / 2,
            y: (stagePtr.y + trappedPose.y) / 2,
          };
        } else {
          touching = false;
        }
        nearTrapped = dist < CFG.reachRange;
        dapUpdate(dt * 1000, {
          handHeld,
          pointer: dapOfferPtr,
          present: Boolean(dapOfferPtr && dapOfferPtr.present),
          spot,
          lead: tapPhase !== "done",
          his: { x: trappedPose.x, y: trappedPose.y },
        });
      } else {
        touching = false;
        nearTrapped = false;
        dapUpdate(dt * 1000, {
          handHeld,
          pointer: null,
          present: false,
          spot,
          lead: tapPhase !== "done",
        });
      }

      const dapArmed = dapPhase !== "idle" && dapPhase !== "done";
      const handOffNow = Boolean(dapYours && dapArmed);
      handOffRef.current = handOffNow;

      const sc = scaleFactor();
      const readyRadius = CFG.dapRadius * sc * CFG.dapReady;
      const inReady =
        Boolean(stagePtr?.present) &&
        Math.hypot(stagePtr!.x - spot.x, stagePtr!.y - spot.y) < readyRadius;
      const canTrack = trappedPose.state === "tracking" && !trappedPose.drive;
      handReadyRef.current = canTrack && inReady && !handOffNow && handHeld;

      const approaching = canTrack && inReady && handHeld && dapPhase === "idle";
      dapApproaching = approaching || (!dapArmed && dapReachBlend > 0 && dapApproaching);

      const parkPt = dapGetPark() ?? (dapApproaching ? spot : null);
      if (parkPt) {
        trappedPose.park = parkPt;
      } else if (scrolledAway && handSprites.peace) {
        trappedPose.park = {
          x: screenRect.x + screenRect.w / 2,
          y: screenRect.y + screenRect.h / 2,
        };
      } else {
        trappedPose.park = null;
      }

      if (dapArmed || approaching) {
        if (parkPt) {
          if (Math.hypot(trappedPose.x - parkPt.x, trappedPose.y - parkPt.y) < CFG.dapReachNear * sc) {
            dapReachBlend = Math.min(1, dapReachBlend + (dt * 1000) / CFG.dapReach);
          }
        } else {
          dapReachBlend = 1;
        }
      } else {
        dapReachBlend = Math.max(0, dapReachBlend - (dt * 1000) / CFG.dapReach);
      }

      // Whiteout calculation & callback
      const whiteoutA = reducedMotion
        ? 0
        : dapPhase === "white" || dapPhase === "flash"
          ? 1
          : dapPhase === "reveal"
            ? (() => {
                const u = Math.min(1, dapT / CFG.dapReveal);
                return Math.max(0, 1 - u * u * (3 - 2 * u));
              })()
            : 0;
      const whiteR = reducedMotion
        ? 0
        : dapPhase === "white"
          ? 10 + 1700 * Math.pow(dapT / CFG.dapWhite, 1.6)
          : dapPhase === "flash" || dapPhase === "reveal"
            ? 4000
            : 0;

      if (whiteoutA > 0) hearts.clear();
      if (heartOrigin && !dapArmed) {
        sfx?.playHeartPop();
      }
      hearts.update(dt, dapArmed ? null : heartOrigin);
      sparks.update(dt, trappedPose.drive ? { x: trappedPose.x, y: trappedPose.y } : null);
      sfx?.setFireLoop(
        !paused && !reducedMotion && (dapPhase === "burning" || dapPhase === "reveal")
      );

      const cRect = canvasEl.getBoundingClientRect();
      const whitePayload: WhiteoutState | null =
        whiteoutA > 0 && dapSpot && whiteR > 0
          ? {
              a: whiteoutA,
              x: cRect.left + dapSpot.x,
              y: cRect.top + dapSpot.y,
              r: whiteR,
            }
          : null;
      const wKey = whitePayload
        ? `${whitePayload.a.toFixed(2)}:${Math.round(whitePayload.r)}`
        : "";
      if (wKey !== lastWhiteKey) {
        lastWhiteKey = wKey;
        callbacks?.onWhiteoutChange?.(whitePayload);
      }

      callbacks?.onHandAwayChange?.(tapPhase !== "done");
      const canOffer =
        tapPhase === "done" &&
        ((dapPhase === "idle" &&
          trappedPose.state === "tracking" &&
          !trappedPose.drive &&
          glassPhase === "intact") ||
          (DAP_POST.has(dapPhase) && dapPhase !== "burning" && dapPhase !== "rejoin"));
      callbacks?.onDapOfferChange?.(canOffer);

      // ---- RENDER ----
      const cursorSize = CFG.size * Math.min(1, Math.max(0.76, sc));
      arrowSprite.build(cursorSize);
      const trappedSize =
        arrowSprite.ready && trappedSprite.ready && trappedSprite.ink
          ? cursorSize * (arrowSprite.ink / trappedSprite.ink)
          : cursorSize;
      trappedSprite.build(trappedSize);
      for (const hsp of hypnoSprites) hsp.build(trappedSize);

      const dapPxScale = CFG.dapPxs * sc;
      const buildByDiv = (sp: RasterSprite, img: HTMLImageElement, divKey: string) => {
        if (img.naturalHeight) {
          sp.build((img.naturalHeight * dapPxScale) / SPRITE_DIVISOR[divKey]);
        }
      };
      buildByDiv(dapYoursSprite, dapYoursImg, "dapYours");
      buildByDiv(handSprites.dapTheirs, handImgs.dapTheirs, "dapTheirs");
      buildByDiv(handSprites.dapClasp, handImgs.dapClasp, "dapClasp");
      buildByDiv(handSprites.dapRest, handImgs.dapRest, "dapRest");
      buildByDiv(handSprites.point, handImgs.point, "hand");
      buildByDiv(handSprites.grab, handImgs.grab, "hand");
      buildByDiv(handSprites.peace, handImgs.peace, "hand");

      for (const [key, list] of Object.entries(fireSprites)) {
        list.forEach((sp, i) => buildByDiv(sp, fireImgs[key][i], key));
      }
      starSprites.forEach((sp, i) => buildByDiv(sp, starImgs[i], "star"));

      const heartScale = (cursorSize / 78) * CFG.heartScale;
      for (const hsp of heartSprites) {
        if (hsp.nativeH) hsp.build(hsp.nativeH * heartScale);
      }
      const hypnoRefH = hypnoImgs[0]?.naturalHeight || 0;
      if (hypnoRefH) {
        for (const ssp of sparkSprites) {
          if (ssp.nativeH) ssp.build((ssp.nativeH * trappedSize) / hypnoRefH);
        }
      }

      if (trappedSprite.ready) {
        const hypReady = hypnoSprites.find((s) => s.ready);
        const nextHullKey =
          `${trappedSprite.canvas.width}x${trappedSprite.canvas.height}` +
          (hypReady ? `+${hypReady.canvas.width}x${hypReady.canvas.height}` : "");
        if (nextHullKey !== hullKey) {
          hullKey = nextHullKey;
          trappedSpriteH = trappedSprite.h;
          trappedHull = computeConvexHull(trappedSprite.canvas, TIP.tipX, TIP.tipY);
          if (hypReady) {
            driveSpriteH = hypReady.h;
            driveHull = computeConvexHull(hypReady.canvas, TIP.tipX, TIP.tipY);
          }
        }
      }

      // Apply camera shake to statue poses
      const shakeStr = `${shakeOffset.x},${shakeOffset.y}`;
      if (shakeStr !== lastShakeStr) {
        lastShakeStr = shakeStr;
        const tf =
          shakeOffset.x || shakeOffset.y
            ? `translate(${shakeOffset.x}px, ${shakeOffset.y}px)`
            : "";
        for (const el of Object.values(poses)) {
          if (el) el.style.transform = tf;
        }
      }

      ctx.clearRect(0, 0, stageSize.w, stageSize.h);
      ctx.save();
      ctx.translate(shakeOffset.x, shakeOffset.y);

      // Background flock (band 1)
      for (const b of boids) {
        if (b.band) drawCursorSprite(arrowSprite, b.x, b.y, b.rot);
      }

      // Clipped CRT + left viewport layer
      ctx.save();
      if (visibleClip) ctx.clip(visibleClip);

      for (const b of boids) {
        if (!b.band) drawCursorSprite(arrowSprite, b.x, b.y, b.rot);
      }

      const isEscaped =
        trappedPose.state === "free" ||
        trappedPose.state === "gone" ||
        trappedPose.state === "leaving";
      const hideForDap = (dapArmed || dapApproaching) && dapReachBlend >= 1;

      if (trappedPose.state !== "dormant" && !isEscaped && !hideForDap) {
        if (dapReachBlend > 0) ctx.globalAlpha = 1 - dapReachBlend;
        const recoilScale = 1 + 0.13 * Math.max(0, 1 - trappedPose.lastImpact / 0.22);
        const hypSp = trappedPose.drive
          ? hypnoSprites[hypnoFrame % (hypnoSprites.length || 1)]
          : null;
        if (hypSp && hypSp.ready) {
          const driveRecoil = 1 + 0.17 * Math.max(0, 1 - trappedPose.lastImpact / 0.22);
          drawCursorSprite(hypSp, trappedPose.x, trappedPose.y, INTRINSIC, driveRecoil);
        } else {
          const expr = trappedPose.drive ? null : pickExpression();
          const useSp = expr && expr.sprite.ready ? expr.sprite : trappedSprite;
          const useRot = expr && expr.upright && expr.sprite.ready ? INTRINSIC : trappedPose.rot;
          drawCursorSprite(useSp, trappedPose.x, trappedPose.y, useRot, recoilScale);
        }
        ctx.globalAlpha = 1;
      }

      if (dapApproaching && dapReachBlend > 0 && trappedPose.state !== "dormant" && !isEscaped) {
        const waitBob =
          Math.sin((dapClock / CFG.dapWaitMs) * Math.PI * 2) * (CFG.dapWait * sc);
        drawAnchored(
          handSprites.dapTheirs,
          "dapTheirs",
          trappedPose.x,
          trappedPose.y + waitBob,
          dapReachBlend
        );
      }

      // Draw cracks inside CRT
      if (glassPhase === "intact" && glassLevel >= 1) {
        const cIdx = Math.min(glassLevel, CRACK_BOXES.length) - 1;
        const cImg = crackImgs[cIdx];
        if (cImg && cImg.complete && cImg.naturalWidth) {
          const ct = crackTransform(screenRect);
          const box = CRACK_BOXES[cIdx];
          ctx.drawImage(
            cImg,
            ct.ox + box.x * ct.s,
            ct.oy + box.y * ct.s,
            box.w * ct.s,
            box.h * ct.s
          );
        }
      }

      sparks.draw(ctx);
      hearts.draw(ctx);
      ctx.restore();

      // Broken electrical sparks
      if (brokenSparks.length) {
        ctx.save();
        for (const sp of brokenSparks) {
          ctx.globalAlpha = 1 - sp.age / sp.life;
          ctx.fillStyle = sp.color;
          ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
        }
        ctx.restore();
      }

      // Falling pixel glass shards
      if (glassPhase === "shattering" && shatterMeta) {
        const u = shatterMeta.u;
        const snap = (v: number) => Math.round(v / u) * u;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        for (const sh of shards) {
          const t = Math.max(0, shatterT - sh.delay);
          const sx = sh.x0 + sh.vx * t;
          const sy = sh.y0 + sh.vy * t + 1300 * t * t;
          const alpha = t < 0.45 ? 1 : Math.max(0, 1 - (t - 0.45) / 0.3);
          if (alpha > 0) {
            ctx.globalAlpha = alpha;
            ctx.drawImage(sh.canvas, snap(sx), snap(sy), sh.w, sh.h);
          }
        }
        ctx.restore();
      }

      // Escaped cursor + pixel `!`
      if (trappedPose.state === "free") {
        drawCursorSprite(trappedSprite, trappedPose.x, trappedPose.y, trappedPose.rot, 1);
        if (trappedPose.exclaim > 0) {
          const cell = Math.max(2, Math.round(1.5 * crackTransform(screenRect).u));
          const stretch = trappedPose.exclaim < 1 ? 1 + (1 - trappedPose.exclaim) * 0.4 : 1;
          const topY = trappedPose.y - 30 - EXCLAIM_GRID.length * cell * stretch;
          ctx.save();
          ctx.globalAlpha = Math.min(1, trappedPose.exclaim);
          for (let r = 0; r < EXCLAIM_GRID.length; r++) {
            for (let c = 0; c < 3; c++) {
              ctx.fillStyle = EXCLAIM_GRID[r][c] === "W" ? "#ffffff" : "#000000";
              ctx.fillRect(
                Math.round(trappedPose.x - 1.5 * cell + c * cell),
                Math.round(topY + r * cell * stretch),
                cell,
                Math.ceil(cell * stretch)
              );
            }
          }
          ctx.restore();
        }
      }

      // Glass impact flecks
      if (flecks.length) {
        ctx.save();
        for (const f of flecks) {
          const frac = f.age / f.life;
          ctx.globalAlpha = 1 - frac * frac;
          ctx.fillStyle = f.color;
          ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
        }
        ctx.restore();
      }

      // Dap-Up hands, star, ring, pixel whiteout, fire
      if (dapSpot) {
        const pxs = Math.max(1, Math.round(CFG.dapPxs * sc));
        const throb =
          dapSurgeT >= 0 && dapSurgeT < CFG.dapThrobMs
            ? Math.sin((dapSurgeT / CFG.dapThrobMs) * Math.PI * 3) *
              Math.pow(1 - dapSurgeT / CFG.dapThrobMs, 2)
            : 0;
        const shudder =
          dapShudderT >= 0 && dapShudderT < CFG.dapShudderMs
            ? Math.sin((dapShudderT / CFG.dapShudderMs) * Math.PI * 5) *
              Math.pow(1 - dapShudderT / CFG.dapShudderMs, 2)
            : 0;
        const jitterY = Math.round(throb * CFG.dapThrob + shudder * CFG.dapShudder) * pxs;
        const join =
          dapPhase === "hold"
            ? Math.min(1, dapT / CFG.dapJoin)
            : DAP_JOINED.has(dapPhase)
              ? 1
              : 0;
        const grip = { x: dapSpot.x + dapGripOffset.x, y: dapSpot.y + dapGripOffset.y };
        const park = dapGetPark();
        const fire = dapGetFire();

        if (!fire && join < 1) {
          if (park) {
            drawAnchored(
              handSprites.dapTheirs,
              "dapTheirs",
              park.x,
              park.y,
              (1 - join) * dapReachBlend
            );
          }
          if (dapYours) {
            drawAnchored(dapYoursSprite, "dapYours", dapYours.x, dapYours.y, 1 - join);
          }
        }
        if (!fire && join > 0) {
          drawAnchored(handSprites.dapClasp, "dapClasp", grip.x, grip.y + jitterY, join);
        }

        if (dapPhase === "star") {
          const stFrac = Math.min(1, dapT / CFG.dapStar);
          const ms = stFrac * CFG.dapStar;
          const outAt = CFG.dapStarOutAt - 1;
          const frameIdx = Math.min(
            starSprites.length - 1,
            ms < outAt * CFG.dapStarIn
              ? Math.floor(ms / CFG.dapStarIn)
              : outAt + Math.floor((ms - outAt * CFG.dapStarIn) / CFG.dapStarOut)
          );
          drawAnchored(starSprites[frameIdx], "star", dapSpot.x, dapSpot.y);
        }

        if (dapPhase === "ring") {
          const rFrac = Math.min(1, dapT / CFG.dapRing);
          ctx.save();
          ctx.globalAlpha = 1 - 0.6 * rFrac;
          ctx.fillStyle = "#ffffff";
          const rad = (pxs / 4) * (14 + 120 * rFrac);
          const dots = Math.max(12, Math.round((2 * Math.PI * rad) / pxs));
          for (let i = 0; i < dots; i++) {
            const ang = (i / dots) * Math.PI * 2;
            ctx.fillRect(
              Math.round((dapSpot.x + Math.cos(ang) * rad) / pxs) * pxs,
              Math.round((dapSpot.y + Math.sin(ang) * rad) / pxs) * pxs,
              pxs,
              pxs
            );
          }
          ctx.restore();
        }

        if (whiteR > 0 && whiteR < stageSize.w) {
          ctx.save();
          ctx.translate(-shakeOffset.x, -shakeOffset.y);
          ctx.fillStyle = "#ffffff";
          const step = 2 * pxs;
          for (let dy = -whiteR; dy <= whiteR; dy += step) {
            const span = Math.sqrt(Math.max(0, whiteR * whiteR - dy * dy));
            const x0 = Math.round((dapSpot.x - span) / step) * step;
            const x1 = Math.round((dapSpot.x + span) / step) * step;
            ctx.fillRect(x0, Math.round((dapSpot.y + dy) / step) * step, x1 - x0 + step, step);
          }
          ctx.restore();
        }

        if (fire) {
          const flick = Math.floor(dapClock / CFG.dapFire) % 6;
          const bob = Math.sin((dapClock / CFG.dapBobMs) * Math.PI * 2) * (CFG.dapBob * sc);
          if (fire.clasp) {
            if (fire.surge !== null && fireSprites.claspSurge.length) {
              const sIdx = Math.min(
                fireSprites.claspSurge.length - 1,
                Math.floor(fire.surge * fireSprites.claspSurge.length)
              );
              drawAnchored(
                fireSprites.claspSurge[sIdx],
                "claspSurge",
                grip.x,
                grip.y + bob + jitterY
              );
            } else {
              drawAnchored(fireSprites.clasp[flick], "clasp", grip.x, grip.y + bob + jitterY);
            }
          } else {
            drawAnchored(fireSprites.theirs[flick], "theirs", dapSpot.x, dapSpot.y + bob);
            if (dapYours) {
              if (fire.yours > 0 && fire.out !== null && fireSprites.yoursOut.length) {
                const oIdx = Math.min(
                  fireSprites.yoursOut.length - 1,
                  Math.floor(fire.out * fireSprites.yoursOut.length)
                );
                drawAnchored(fireSprites.yoursOut[oIdx], "yoursOut", dapYours.x, dapYours.y);
              } else if (fire.yours > 0) {
                drawAnchored(
                  fireSprites.yours[flick],
                  "yours",
                  dapYours.x,
                  dapYours.y,
                  fire.yours
                );
              } else {
                const restFrac =
                  tapPhase === "down"
                    ? Math.max(0, 1 - tapT / CFG.tapSwap)
                    : tapPhase === "break"
                      ? Math.min(1, tapT / CFG.tapSwap)
                      : tapPhase === "home"
                        ? 1
                        : 0;
                if (restFrac < 1) {
                  drawAnchored(dapYoursSprite, "dapYours", dapYours.x, dapYours.y, 1 - restFrac);
                }
                if (restFrac > 0) {
                  drawAnchored(handSprites.dapRest, "dapRest", dapYours.x, dapYours.y, restFrac);
                }
              }
            }
          }
        }

        // Warm orange color-blend glow on the statue while burning
        if (glowEl) {
          const revealFrac = dapPhase === "reveal" ? Math.min(1, dapT / CFG.dapReveal) : 1;
          if (!fire) {
            glowEl.style.opacity = "0";
            if (glowCoreEl) glowCoreEl.style.opacity = "0";
          } else {
            const gPt = fire.clasp ? grip : dapSpot;
            const bob = Math.sin((dapClock / CFG.dapBobMs) * Math.PI * 2) * (CFG.dapBob * sc);
            const gy = gPt.y + bob + (fire.clasp ? jitterY : 0);
            const pulse = 0.9 + 0.1 * (bob / Math.max(1, CFG.dapBob * sc));
            const applyGlow = (el: HTMLElement | null, diameter: number, baseOpacity: number) => {
              if (!el) return;
              if (glowSizeCache.get(el) !== diameter) {
                glowSizeCache.set(el, diameter);
                el.style.left = "0px";
                el.style.top = "0px";
                el.style.width = `${diameter}px`;
                el.style.height = `${diameter}px`;
                el.style.filter = `blur(${(15 * diameter) / CFG.dapGlow}px)`;
              }
              el.style.transform = `translate3d(${gPt.x - diameter / 2}px, ${gy - diameter / 2}px, 0)`;
              el.style.opacity = String(baseOpacity * CFG.dapGlowMax * revealFrac * pulse);
            };
            const d = CFG.dapGlow * sc;
            applyGlow(glowEl, d, CFG.dapGlowHalo);
            applyGlow(glowCoreEl, d * CFG.dapGlowCore, 1);
          }
        }
      } else if (glowEl) {
        glowEl.style.opacity = "0";
        if (glowCoreEl) glowCoreEl.style.opacity = "0";
      }

      // Autonomous mobile/button hand preview before dap handoff
      if (
        (tapPhase === "down" || tapPhase === "wait" || tapPhase === "dive") &&
        !handOffNow
      ) {
        const restFrac = tapPhase === "down" ? Math.max(0, 1 - tapT / CFG.tapSwap) : 0;
        const px = tapPos.x;
        const py = tapPos.y + tapBobY;
        if (restFrac < 1) {
          drawAnchored(dapYoursSprite, "dapYours", px, py, tapAlpha * (1 - restFrac));
        }
        if (restFrac > 0) {
          drawAnchored(handSprites.dapRest, "dapRest", px, py, tapAlpha * restFrac);
        }
      }

      ctx.restore();
    }

    rafId = window.requestAnimationFrame(frame);
  };

  // Pointerdown listener for dap fire surge & hypno jolt
  const onGlobalPointerDown = (e: PointerEvent) => {
    if (destroyed) return;
    if (trappedPose.drive && trappedPose.state !== "dormant") {
      trappedPose.lastImpact = 0;
      sfx?.playHypnoJolt();
    }
    if (dapPhase === "burning" || dapPhase === "reveal") {
      if (tapPhase !== "done" && dapSpot) {
        const sr = stageEl.getBoundingClientRect();
        const sx = e.clientX - sr.left;
        const sy = e.clientY - sr.top;
        const gPt = { x: dapSpot.x + dapGripOffset.x, y: dapSpot.y + dapGripOffset.y };
        if (Math.hypot(sx - gPt.x, sy - gPt.y) > CFG.dapRadius * scaleFactor()) return;
      }
      if (!reducedMotion) {
        dapSurgeT = 0;
        sfx?.playFireSurge();
      }
    }
  };
  window.addEventListener("pointerdown", onGlobalPointerDown);

  const onResize = () => {
    if (resizeRafId || destroyed) return;
    resizeRafId = window.requestAnimationFrame(() => {
      resizeRafId = 0;
      if (!destroyed) layout();
    });
  };
  window.addEventListener("resize", onResize);

  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
  ro?.observe(stageEl);
  ro?.observe(statueSlotEl);

  const onVisibility = () => {
    if (destroyed) return;
    if (document.hidden) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!rafId) {
      lastNow = performance.now();
      rafId = window.requestAnimationFrame(frame);
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  // Boot
  layout();
  replay();
  if (reducedMotion) settle();

  let started = false;
  const startLoop = () => {
    if (started || destroyed) return;
    started = true;
    layout();
    lastNow = performance.now();
    rafId = window.requestAnimationFrame(frame);
  };
  arrowImg.decode?.().then(startLoop).catch(startLoop);
  arrowImg.onload = startLoop;
  arrowImg.onerror = startLoop;
  if (arrowImg.complete && arrowImg.naturalWidth) startLoop();

  // Radial hull clamping for plugged-in mouse hypno steering
  const rayHalfBox = (ux: number, uy: number) =>
    Math.min(
      Math.abs(ux) < 1e-9 ? Infinity : screenRect.w / 2 / Math.abs(ux),
      Math.abs(uy) < 1e-9 ? Infinity : screenRect.h / 2 / Math.abs(uy)
    );

  const buildDrivePolar = () => {
    if (!cageField) return;
    const useHull = driveHull.length ? driveHull : trappedHull;
    const useH = driveSpriteH || trappedSpriteH;
    if (!useHull.length || !useH) return;
    const key = `${hullKey}|${useH}|${screenRect.x},${screenRect.y},${screenRect.w},${screenRect.h}`;
    if (key === drivePolarKey) return;
    drivePolarKey = key;
    const cx = screenRect.x + screenRect.w / 2;
    const cy = screenRect.y + screenRect.h / 2;
    const table = new Float64Array(128);
    for (let i = 0; i < 128; i++) {
      const ang = (i / 128) * Math.PI * 2;
      const ux = Math.cos(ang);
      const uy = Math.sin(ang);
      const maxD = rayHalfBox(ux, uy);
      const fitsAt = (f: number) =>
        cageField!.fits(cx + ux * f * maxD, cy + uy * f * maxD, 1, 0, useHull, useH);
      let lo = 0;
      for (let step = 1; step <= 24; step++) {
        const f = step / 24;
        if (!fitsAt(f)) break;
        lo = f;
      }
      let hi = Math.min(1, lo + 1 / 24);
      for (let b = 0; b < 10; b++) {
        const mid = (lo + hi) / 2;
        if (fitsAt(mid)) lo = mid;
        else hi = mid;
      }
      table[i] = lo * maxD;
    }
    drivePolarRadii = table;
  };

  return {
    replay,
    settle,
    layout,
    setPaused(v: boolean) {
      paused = v;
      if (v) sfx?.setFireLoop(false);
      else lastNow = performance.now();
    },
    setHandHeld(v: boolean) {
      handHeld = v;
    },
    drive(pt: Point | null) {
      if (!pt) {
        trappedPose.drive = null;
        return;
      }
      buildDrivePolar();
      const cx = screenRect.x + screenRect.w / 2;
      const cy = screenRect.y + screenRect.h / 2;
      if (!drivePolarRadii) {
        trappedPose.drive = pt;
        return;
      }
      const dx = pt.x - cx;
      const dy = pt.y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < 1e-6) {
        trappedPose.drive = { x: cx, y: cy };
        return;
      }
      const ux = dx / dist;
      const uy = dy / dist;
      const frac = Math.min(1, dist / rayHalfBox(ux, uy));
      const idx = ((Math.floor((Math.atan2(uy, ux) / (2 * Math.PI)) * 128) % 128) + 128) % 128;
      const limit = Math.min(drivePolarRadii[idx], drivePolarRadii[(idx + 1) % 128]);
      trappedPose.drive = { x: cx + ux * frac * limit, y: cy + uy * frac * limit };
    },
    jolt() {
      if (trappedPose.drive && trappedPose.state !== "dormant") {
        trappedPose.lastImpact = 0;
      }
    },
    tapGlass(clientX: number, clientY: number) {
      if (!cageField || trappedPose.state !== "tracking" || tapPhase !== "done") return null;
      if (dapPhase !== "idle" && dapPhase !== "done") return null;
      const sr = stageEl.getBoundingClientRect();
      const sx = clientX - sr.left;
      const sy = clientY - sr.top;
      if (!cageField.isInside(sx, sy)) return null;
      ensurePoseSrc("broken");
      return tapGlassInternal(screenRect, cageField);
    },
    tapHand(clientX: number, clientY: number) {
      if (tapPhase !== "done" || !cageField) return false;
      const canStart =
        dapPhase === "idle"
          ? trappedPose.state === "tracking" && !trappedPose.drive && glassPhase === "intact"
          : DAP_POST.has(dapPhase) && dapPhase !== "burning" && dapPhase !== "rejoin";
      if (!canStart) return false;
      const sr = stageEl.getBoundingClientRect();
      return tapStart({ x: clientX - sr.left, y: clientY - sr.top }, dapSpotPos());
    },
    tapFire(clientX: number, clientY: number, handX: number, handY: number) {
      if (!DAP_POST.has(dapPhase) || dapPhase === "burning" || dapPhase === "rejoin" || !dapSpot) {
        return false;
      }
      const sr = stageEl.getBoundingClientRect();
      const sx = clientX - sr.left;
      const sy = clientY - sr.top;
      const gPt = { x: dapSpot.x + dapGripOffset.x, y: dapSpot.y + dapGripOffset.y };
      if (Math.hypot(sx - gPt.x, sy - gPt.y) > CFG.dapRadius * scaleFactor()) return false;
      return tapStart({ x: handX - sr.left, y: handY - sr.top }, dapSpotPos());
    },
    getPortViewport() {
      const sr = stageEl.getBoundingClientRect();
      return {
        x: sr.left + artRect.x + 0.2536 * artRect.w,
        y: sr.top + artRect.y + 0.4096 * artRect.h,
      };
    },
    getScreenViewport() {
      const sr = stageEl.getBoundingClientRect();
      return {
        x: sr.left + screenRect.x,
        y: sr.top + screenRect.y,
        w: screenRect.w,
        h: screenRect.h,
      };
    },
    getArtRect() {
      return { ...artRect };
    },
    getScreenRect() {
      return { ...screenRect };
    },
    isGlassIntact() {
      return glassPhase === "intact";
    },
    destroy() {
      destroyed = true;
      sfx?.setFireLoop(false);
      window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(resizeRafId);
      ro?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", updateScrollAway);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("pointerdown", onGlobalPointerDown);
      document.removeEventListener("visibilitychange", onVisibility);
      handOffRef.current = false;
      handReadyRef.current = false;
    },
  };
}
