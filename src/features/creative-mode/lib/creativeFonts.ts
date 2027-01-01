import localFont from "next/font/local";
import type { CreativeFontPairing } from "../types/creativeMode";

/**
 * Self-hosted via next/font/local to avoid intermittent Google Fonts /l/font
 * extensionless URL build failures on Vercel.
 */
const geist = localFont({
  src: "./fonts/geist-latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--creative-loaded-geist",
});

const geistMono = localFont({
  src: "./fonts/geist-mono-latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--creative-loaded-geist-mono",
});

const instrumentSerif = localFont({
  src: "./fonts/instrument-serif-latin.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--creative-loaded-instrument-serif",
});

const instrumentSans = localFont({
  src: "./fonts/instrument-sans-latin.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--creative-loaded-instrument-sans",
});

const newsreader = localFont({
  src: "./fonts/newsreader-latin.woff2",
  weight: "200 800",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--creative-loaded-newsreader",
});

const bricolage = localFont({
  src: "./fonts/bricolage-grotesque-latin.woff2",
  weight: "200 800",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--creative-loaded-bricolage",
});

const figtree = localFont({
  src: "../../../app/fonts/figtree-latin.woff2",
  weight: "300 900",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--creative-loaded-figtree",
});

const fraunces = localFont({
  src: "./fonts/fraunces-latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--creative-loaded-fraunces",
});

const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-latin.woff2",
  weight: "300 700",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--creative-loaded-space",
});

const plexMono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-mono-latin-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/ibm-plex-mono-latin-600.woff2", weight: "600", style: "normal" },
  ],
  display: "swap",
  preload: false,
  variable: "--creative-loaded-plex",
});

// Static assets are bundled locally by Next, independent of Google Fonts availability.
export const creativeFontVariables = [
  geist,
  geistMono,
  instrumentSerif,
  instrumentSans,
  newsreader,
  bricolage,
  figtree,
  fraunces,
  spaceGrotesk,
  plexMono,
]
  .map((font) => font.variable)
  .join(" ");

const existingMono = '"JetBrains Mono", ui-monospace, monospace';
export const CREATIVE_FONT_PAIRINGS = {
  original: { label: "Original", heading: "", body: "", mono: "", weight: 600 },
  geist: { label: "Geist + Geist Mono", heading: "var(--creative-loaded-geist)", body: "var(--creative-loaded-geist)", mono: "var(--creative-loaded-geist-mono)", weight: 600 },
  "instrument-serif": { label: "Instrument Serif + Geist", heading: "var(--creative-loaded-instrument-serif)", body: "var(--creative-loaded-geist)", mono: existingMono, weight: 400 },
  newsreader: { label: "Newsreader + Instrument Sans", heading: "var(--creative-loaded-newsreader)", body: "var(--creative-loaded-instrument-sans)", mono: existingMono, weight: 600 },
  bricolage: { label: "Bricolage Grotesque + Figtree", heading: "var(--creative-loaded-bricolage)", body: "var(--creative-loaded-figtree)", mono: existingMono, weight: 600 },
  fraunces: { label: "Fraunces + Geist", heading: "var(--creative-loaded-fraunces)", body: "var(--creative-loaded-geist)", mono: existingMono, weight: 600 },
  "space-grotesk": { label: "Space Grotesk + IBM Plex Mono", heading: "var(--creative-loaded-space)", body: "var(--creative-loaded-space)", mono: "var(--creative-loaded-plex)", weight: 600 },
} satisfies Record<CreativeFontPairing, { label: string; heading: string; body: string; mono: string; weight: number }>;
