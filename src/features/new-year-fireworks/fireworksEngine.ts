export type BurstKind =
  | "chrysanthemum"
  | "willow"
  | "double-ring"
  | "starburst"
  | "year-2027";

export interface FireworkPalette {
  core: string;
  primary: string;
  secondary: string;
  ember: string;
}

export interface TrailPoint {
  x: number;
  y: number;
}

export interface FireworkFlash {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  radius: number;
  paletteIndex: number;
  baseAlpha: number;
}

export interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  paletteIndex: number;
  burstKind: BurstKind;
  pixelSize: number;
  inGutter: boolean;
  scale: number;
  trail: TrailPoint[];
}

export interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
  drag: number;
  gravity: number;
  paletteIndex: number;
  colorSlot: "core" | "primary" | "secondary" | "ember";
  twinklePhase: number;
  twinkleRate: number;
  baseAlpha: number;
  crackleAt: number; // > 0 spawns micro-sparks once reached
  hasCrackled: boolean;
  trail: TrailPoint[];
  maxTrail: number;
}

export interface FireworksWorld {
  width: number;
  height: number;
  rockets: FireworkRocket[];
  particles: FireworkParticle[];
  flashes: FireworkFlash[];
  nextLaunchIn: number;
  launchCount: number;
  lastSide: "left" | "right";
}

export const READING_COLUMN_WIDTH = 760;
const MAX_ROCKETS = 5;
const MAX_PARTICLES_HIGH = 520;
const MAX_PARTICLES_LOW = 180;

/**
 * Restrained festive palettes calibrated for Standard mode's dark graphite (#141416)
 * and light paper (#fafafa) surfaces. Zero violet/lavender; crisp contrast in both themes.
 */
export const DARK_PALETTES: readonly FireworkPalette[] = [
  { core: "#fffbeb", primary: "#fde68a", secondary: "#fbbf24", ember: "#b45309" }, // Champagne Gold
  { core: "#ffffff", primary: "#f4f4f5", secondary: "#fcd34d", ember: "#a1a1aa" }, // Starlight & Amber
  { core: "#fff1f2", primary: "#fda4af", secondary: "#fb7185", ember: "#fde68a" }, // Coral & Champagne
  { core: "#ecfeff", primary: "#a5f3fc", secondary: "#38bdf8", ember: "#bae6fd" }, // Glacial Cyan
  { core: "#ecfdf5", primary: "#a7f3d0", secondary: "#34d399", ember: "#fde68a" }, // Mint & Gold
];

export const LIGHT_PALETTES: readonly FireworkPalette[] = [
  { core: "#78350f", primary: "#b45309", secondary: "#d97706", ember: "#f59e0b" }, // Burnished Gold
  { core: "#18181b", primary: "#3f3f46", secondary: "#b45309", ember: "#71717a" }, // Graphite & Ochre
  { core: "#881337", primary: "#be123c", secondary: "#e11d48", ember: "#d97706" }, // Crimson Vermilion
  { core: "#0c4a6e", primary: "#0369a1", secondary: "#0284c7", ember: "#475569" }, // Deep Cerulean
  { core: "#064e3b", primary: "#047857", secondary: "#0f766e", ember: "#b45309" }, // Pine & Brass
];

// Compact 3x5 crisp bitmap numerals for the rare wide-gutter "2027" pixel sky-stamp
const DIGIT_GLYPHS: Record<string, readonly string[]> = {
  "2": ["111", "001", "111", "100", "111"],
  "0": ["111", "101", "101", "101", "111"],
  "7": ["111", "001", "001", "010", "010"],
};

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function getGutterMetrics(width: number): {
  gutterWidth: number;
  colLeft: number;
  colRight: number;
  hasWideGutters: boolean;
} {
  const colLeft = Math.max(0, (width - READING_COLUMN_WIDTH) / 2);
  const colRight = Math.min(width, (width + READING_COLUMN_WIDTH) / 2);
  const gutterWidth = colLeft;
  return {
    gutterWidth,
    colLeft,
    colRight,
    hasWideGutters: gutterWidth >= 120,
  };
}

export function createWorld(width: number, height: number): FireworksWorld {
  return {
    width,
    height,
    rockets: [],
    particles: [],
    flashes: [],
    // Prompt welcome shell right after mount so the sky feels alive immediately
    nextLaunchIn: 0.2,
    launchCount: 0,
    lastSide: Math.random() < 0.5 ? "left" : "right",
  };
}

function pickBurstKind(launchIndex: number, gutterWidth: number, lowPerf: boolean): BurstKind {
  // Subtle "2027" bitmap sky-stamp only when an open desktop gutter has clean breathing room
  if (!lowPerf && gutterWidth >= 210 && launchIndex > 0 && launchIndex % 6 === 3) {
    return "year-2027";
  }
  const roll = Math.random();
  if (roll < 0.34) return "chrysanthemum";
  if (roll < 0.62) return "willow";
  if (roll < 0.82) return "double-ring";
  return "starburst";
}

export function spawnRocket(world: FireworksWorld, lowPerf: boolean): void {
  if (world.rockets.length >= MAX_ROCKETS) return;

  const { width, height } = world;
  const { gutterWidth, colLeft, colRight, hasWideGutters } = getGutterMetrics(width);

  let targetX: number;
  let targetY: number;
  let inGutter = false;
  let scale = 0.72;

  if (hasWideGutters) {
    // Alternate left and right sky bays around the centered 760px reading column
    const side: "left" | "right" = world.lastSide === "left" ? "right" : "left";
    world.lastSide = side;
    inGutter = true;
    scale = clamp(gutterWidth / 250, 0.85, 1.38);

    const outerPad = Math.max(44, Math.min(92, gutterWidth * 0.27));
    const innerPad = Math.max(48, Math.min(96, gutterWidth * 0.29));

    if (side === "left") {
      const minX = outerPad;
      const maxX = Math.max(minX + 16, colLeft - innerPad);
      targetX = rand(minX, maxX);
    } else {
      const minX = colRight + innerPad;
      const maxX = Math.max(minX + 16, width - outerPad);
      targetX = rand(minX, maxX);
    }

    targetY = rand(height * 0.14, height * 0.52);
  } else {
    // Narrow viewports: keep bursts gentle in the upper sky behind the header/content
    targetX = rand(width * 0.14, width * 0.86);
    targetY = rand(height * 0.1, height * 0.34);
  }

  const startY = Math.min(height + 12, targetY + rand(height * 0.36, height * 0.58));
  const flightTime = rand(0.58, 0.82);
  const gravity = 230;
  const startX = targetX + rand(-28, 28);

  // Solve initial velocities so rocket reaches apex cleanly at (targetX, targetY)
  const vx = (targetX - startX) / flightTime;
  const vy = (targetY - startY - 0.5 * gravity * flightTime * flightTime) / flightTime;

  const burstKind = pickBurstKind(world.launchCount, gutterWidth, lowPerf);
  const paletteIndex =
    burstKind === "willow" || burstKind === "year-2027"
      ? 0 // Champagne gold for signature willow and 2027 sky-stamp
      : Math.floor(Math.random() * DARK_PALETTES.length);

  world.launchCount += 1;
  world.rockets.push({
    x: startX,
    y: startY,
    vx,
    vy,
    targetY,
    paletteIndex,
    burstKind,
    pixelSize: hasWideGutters ? 3 : 2,
    inGutter,
    scale,
    trail: [],
  });
}

function pushParticle(
  world: FireworksWorld,
  particle: FireworkParticle,
  maxParticles: number
): void {
  if (world.particles.length >= maxParticles) {
    world.particles.shift();
  }
  world.particles.push(particle);
}

export function detonateRocket(
  world: FireworksWorld,
  rocket: FireworkRocket,
  lowPerf: boolean
): void {
  const maxParticles = lowPerf ? MAX_PARTICLES_LOW : MAX_PARTICLES_HIGH;
  const baseAlpha = rocket.inGutter ? 0.94 : 0.5;
  const px = rocket.pixelSize;
  const s = rocket.scale;

  // Crisp 180ms ignition flash at burst epicenter
  world.flashes.push({
    x: rocket.x,
    y: rocket.y,
    age: 0,
    maxAge: 0.19,
    radius: Math.round(14 * s),
    paletteIndex: rocket.paletteIndex,
    baseAlpha: baseAlpha * 0.72,
  });

  if (rocket.burstKind === "year-2027") {
    const text = "2027";
    const cell = 8;
    const digitGap = 8;
    const digitW = 3 * cell;
    const totalW = text.length * digitW + (text.length - 1) * digitGap;
    const totalH = 5 * cell;
    const originX = rocket.x - totalW / 2;
    const originY = rocket.y - totalH / 2;

    for (let d = 0; d < text.length; d++) {
      const glyph = DIGIT_GLYPHS[text[d]];
      const dxBase = originX + d * (digitW + digitGap);
      for (let row = 0; row < glyph.length; row++) {
        for (let col = 0; col < glyph[row].length; col++) {
          if (glyph[row][col] !== "1") continue;
          const pxX = dxBase + col * cell;
          const pxY = originY + row * cell;
          pushParticle(
            world,
            {
              x: pxX,
              y: pxY,
              vx: (pxX - rocket.x) * 0.22 + rand(-3, 3),
              vy: (pxY - rocket.y) * 0.22 + rand(-3, 3),
              age: 0,
              maxAge: rand(2.1, 2.55),
              size: px + 1,
              drag: 0.92,
              gravity: 15,
              paletteIndex: rocket.paletteIndex,
              colorSlot: (row + col) % 3 === 0 ? "core" : "primary",
              twinklePhase: rand(0, Math.PI * 2),
              twinkleRate: rand(8, 13),
              baseAlpha,
              crackleAt: 0,
              hasCrackled: false,
              trail: [],
              maxTrail: 3,
            },
            maxParticles
          );
        }
      }
    }
    return;
  }

  if (rocket.burstKind === "double-ring") {
    const outerCount = lowPerf ? 18 : 28;
    const innerCount = lowPerf ? 10 : 16;
    const outerSpeed = rand(145, 185) * s;
    const innerSpeed = outerSpeed * 0.56;

    for (let i = 0; i < outerCount; i++) {
      const angle = (i / outerCount) * Math.PI * 2 + rand(-0.05, 0.05);
      const speed = outerSpeed * rand(0.93, 1.07);
      pushParticle(
        world,
        {
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          maxAge: rand(1.3, 1.75),
          size: px,
          drag: 0.955,
          gravity: 58,
          paletteIndex: rocket.paletteIndex,
          colorSlot: i % 2 === 0 ? "primary" : "secondary",
          twinklePhase: rand(0, Math.PI * 2),
          twinkleRate: rand(8, 13),
          baseAlpha,
          crackleAt: 0,
          hasCrackled: false,
          trail: [],
          maxTrail: lowPerf ? 3 : 7,
        },
        maxParticles
      );
    }

    for (let i = 0; i < innerCount; i++) {
      const angle = (i / innerCount) * Math.PI * 2 + rand(-0.05, 0.05);
      const speed = innerSpeed * rand(0.93, 1.07);
      pushParticle(
        world,
        {
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          maxAge: rand(0.95, 1.3),
          size: Math.max(2, px - 1),
          drag: 0.948,
          gravity: 44,
          paletteIndex: rocket.paletteIndex,
          colorSlot: "core",
          twinklePhase: rand(0, Math.PI * 2),
          twinkleRate: rand(10, 15),
          baseAlpha,
          crackleAt: 0,
          hasCrackled: false,
          trail: [],
          maxTrail: lowPerf ? 2 : 5,
        },
        maxParticles
      );
    }
    return;
  }

  if (rocket.burstKind === "willow") {
    const count = lowPerf ? 20 : 34;
    const baseSpeed = rand(120, 165) * s;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + rand(-0.1, 0.1);
      const speed = baseSpeed * rand(0.62, 1.08);
      pushParticle(
        world,
        {
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          age: 0,
          maxAge: rand(1.85, 2.45),
          size: i % 3 === 0 ? px : Math.max(2, px - 1),
          drag: 0.96,
          gravity: 96,
          paletteIndex: rocket.paletteIndex,
          colorSlot: i % 4 === 0 ? "core" : i % 2 === 0 ? "primary" : "secondary",
          twinklePhase: rand(0, Math.PI * 2),
          twinkleRate: rand(9, 15),
          baseAlpha: baseAlpha * 0.96,
          crackleAt: 0,
          hasCrackled: false,
          trail: [],
          maxTrail: lowPerf ? 4 : 9,
        },
        maxParticles
      );
    }
    return;
  }

  if (rocket.burstKind === "starburst") {
    const spokes = 10;
    const tiers = lowPerf ? 2 : 3;
    const maxSpeed = rand(150, 195) * s;
    for (let sIdx = 0; sIdx < spokes; sIdx++) {
      const angle = (sIdx / spokes) * Math.PI * 2 + Math.PI / 10;
      for (let t = 1; t <= tiers; t++) {
        const speed = (maxSpeed * t) / tiers;
        const isTip = t === tiers;
        pushParticle(
          world,
          {
            x: rocket.x,
            y: rocket.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            age: 0,
            maxAge: rand(1.15, 1.55),
            size: isTip ? px : Math.max(2, px - 1),
            drag: 0.952,
            gravity: 54,
            paletteIndex: rocket.paletteIndex,
            colorSlot: isTip ? "core" : t === 2 ? "primary" : "secondary",
            twinklePhase: rand(0, Math.PI * 2),
            twinkleRate: rand(8, 13),
            baseAlpha,
            crackleAt: !lowPerf && isTip && sIdx % 2 === 0 ? 0.62 : 0,
            hasCrackled: false,
            trail: [],
            maxTrail: lowPerf ? 3 : 7,
          },
          maxParticles
        );
      }
    }
    return;
  }

  // Default: Chrysanthemum full radial sweep
  const count = lowPerf ? 22 : 38;
  const maxSpeed = rand(138, 190) * s;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + rand(-0.07, 0.07);
    const speed = maxSpeed * rand(0.68, 1.06);
    pushParticle(
      world,
      {
        x: rocket.x,
        y: rocket.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: 0,
        maxAge: rand(1.3, 1.85),
        size: i % 3 === 0 ? px : Math.max(2, px - 1),
        drag: 0.955,
        gravity: 62,
        paletteIndex: rocket.paletteIndex,
        colorSlot: i % 5 === 0 ? "core" : i % 2 === 0 ? "primary" : "secondary",
        twinklePhase: rand(0, Math.PI * 2),
        twinkleRate: rand(8, 13),
        baseAlpha,
        crackleAt: 0,
        hasCrackled: false,
        trail: [],
        maxTrail: lowPerf ? 3 : 8,
      },
      maxParticles
    );
  }
}

export function stepWorld(world: FireworksWorld, dt: number, lowPerf: boolean): void {
  const clampedDt = Math.min(0.05, Math.max(0.001, dt));
  const maxParticles = lowPerf ? MAX_PARTICLES_LOW : MAX_PARTICLES_HIGH;
  const { hasWideGutters } = getGutterMetrics(world.width);

  // Scheduled shell launches with calm, rhythmic pacing and occasional paired salvo
  world.nextLaunchIn -= clampedDt;
  if (world.nextLaunchIn <= 0) {
    spawnRocket(world, lowPerf);
    if (world.launchCount === 1 && hasWideGutters) {
      world.nextLaunchIn = 0.55;
    } else if (!lowPerf && hasWideGutters && Math.random() < 0.25) {
      world.nextLaunchIn = rand(0.32, 0.55);
    } else if (lowPerf) {
      world.nextLaunchIn = rand(2.3, 3.6);
    } else if (hasWideGutters) {
      world.nextLaunchIn = rand(1.2, 2.15);
    } else {
      world.nextLaunchIn = rand(2.1, 3.3);
    }
  }

  // Update detonation flashes
  for (let i = world.flashes.length - 1; i >= 0; i--) {
    world.flashes[i].age += clampedDt;
    if (world.flashes[i].age >= world.flashes[i].maxAge) {
      world.flashes.splice(i, 1);
    }
  }

  // Update ascending rockets
  for (let i = world.rockets.length - 1; i >= 0; i--) {
    const r = world.rockets[i];
    r.trail.push({ x: r.x, y: r.y });
    if (r.trail.length > (lowPerf ? 5 : 9)) {
      r.trail.shift();
    }

    r.vy += 230 * clampedDt;
    r.x += r.vx * clampedDt;
    r.y += r.vy * clampedDt;

    if (r.vy >= -18 || r.y <= r.targetY) {
      detonateRocket(world, r, lowPerf);
      world.rockets.splice(i, 1);
    }
  }

  // Update burst particles
  const dragScale = clampedDt * 60;
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const p = world.particles[i];
    p.age += clampedDt;
    if (p.age >= p.maxAge) {
      world.particles.splice(i, 1);
      continue;
    }

    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > p.maxTrail) {
      p.trail.shift();
    }

    const damping = Math.pow(p.drag, dragScale);
    p.vx *= damping;
    p.vy = p.vy * damping + p.gravity * clampedDt;
    p.x += p.vx * clampedDt;
    p.y += p.vy * clampedDt;

    // Optional secondary micro-crackle burst at starburst tips
    if (p.crackleAt > 0 && !p.hasCrackled && p.age / p.maxAge >= p.crackleAt) {
      p.hasCrackled = true;
      for (let c = 0; c < 4; c++) {
        const angle = (c / 4) * Math.PI * 2 + Math.PI / 4;
        pushParticle(
          world,
          {
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * 38,
            vy: Math.sin(angle) * 38,
            age: 0,
            maxAge: 0.45,
            size: 2,
            drag: 0.91,
            gravity: 38,
            paletteIndex: p.paletteIndex,
            colorSlot: "core",
            twinklePhase: c * 1.5,
            twinkleRate: 14,
            baseAlpha: p.baseAlpha * 0.85,
            crackleAt: 0,
            hasCrackled: true,
            trail: [],
            maxTrail: 2,
          },
          maxParticles
        );
      }
    }
  }
}

/**
 * Deterministic static pixel sky bursts rendered when `prefers-reduced-motion` is enabled.
 */
export function createStaticConstellation(width: number, height: number): FireworkParticle[] {
  const { gutterWidth, colLeft, colRight, hasWideGutters } = getGutterMetrics(width);
  const centers: Array<{ x: number; y: number; paletteIndex: number; radius: number }> =
    hasWideGutters
      ? [
          {
            x: Math.max(76, colLeft - Math.min(gutterWidth * 0.5, 155)),
            y: height * 0.25,
            paletteIndex: 0,
            radius: 68,
          },
          {
            x: Math.min(width - 76, colRight + Math.min(gutterWidth * 0.5, 155)),
            y: height * 0.36,
            paletteIndex: 3,
            radius: 58,
          },
        ]
      : [
          { x: width * 0.2, y: height * 0.16, paletteIndex: 0, radius: 34 },
          { x: width * 0.82, y: height * 0.22, paletteIndex: 3, radius: 28 },
        ];

  const particles: FireworkParticle[] = [];
  const alpha = hasWideGutters ? 0.78 : 0.4;

  for (const burst of centers) {
    const spokes = 12;
    for (let i = 0; i < spokes; i++) {
      const angle = (i / spokes) * Math.PI * 2;
      for (let step = 1; step <= 3; step++) {
        const dist = (burst.radius * step) / 3;
        particles.push({
          x: burst.x + Math.cos(angle) * dist,
          y: burst.y + Math.sin(angle) * dist,
          vx: 0,
          vy: 0,
          age: 0.2,
          maxAge: 1,
          size: step === 3 ? 3 : 2,
          drag: 1,
          gravity: 0,
          paletteIndex: burst.paletteIndex,
          colorSlot: step === 1 ? "core" : i % 2 === 0 ? "primary" : "secondary",
          twinklePhase: 0,
          twinkleRate: 0,
          baseAlpha: alpha * (step === 3 ? 0.95 : step === 2 ? 0.72 : 0.5),
          crackleAt: 0,
          hasCrackled: true,
          trail: [],
          maxTrail: 0,
        });
      }
    }
  }

  return particles;
}
