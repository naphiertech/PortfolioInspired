/**
 * Curated subset of 14 pixel-art Claude mascots adapted from `claudesprites@1.1.0`
 * (https://claudespritez.fun — MIT License, © sumukhj1219).
 *
 * All sprite sheets are 1536×64px (24 horizontal 64×64 frames):
 *  - Frames 0..5:   idle
 *  - Frames 6..11:  touch (hover reaction)
 *  - Frames 12..17: walk  (unused — sprites stay anchored where placed)
 *  - Frames 18..23: hit   (click/tap reaction)
 */

export type ClaudeSpriteId =
  | "thinker"
  | "wizard"
  | "coder"
  | "greeter"
  | "astronaut"
  | "gardener"
  | "painter"
  | "alchemist"
  | "arcade"
  | "coffee"
  | "drummer"
  | "reader"
  | "astronomer"
  | "sparkler"
  | "explorer"
  | "hammock"
  | "juggler"
  | "knight"
  | "builder";

export interface ClaudeSpriteMeta {
  id: ClaudeSpriteId;
  sheetNumber: number;
  src: string;
  label: string;
  defaultQuip: string;
  idleSpeed: string;
}

export const CLAUDE_SPRITES: Record<ClaudeSpriteId, ClaudeSpriteMeta> = {
  thinker: {
    id: "thinker",
    sheetNumber: 1,
    src: "/sprites/claude/c1.png",
    label: "Thinking Claude",
    defaultQuip: "Mulling over architecture...",
    idleSpeed: "5s",
  },
  wizard: {
    id: "wizard",
    sheetNumber: 3,
    src: "/sprites/claude/c3.png",
    label: "Wizard Claude",
    defaultQuip: "Casting clean UI spells",
    idleSpeed: "0.95s",
  },
  coder: {
    id: "coder",
    sheetNumber: 5,
    src: "/sprites/claude/c5.png",
    label: "Coder Claude",
    defaultQuip: "Shipping code...",
    idleSpeed: "1s",
  },
  greeter: {
    id: "greeter",
    sheetNumber: 9,
    src: "/sprites/claude/c9.png",
    label: "Friendly Claude",
    defaultQuip: "Say hi anytime!",
    idleSpeed: "1.1s",
  },
  astronaut: {
    id: "astronaut",
    sheetNumber: 21,
    src: "/sprites/claude/c21.png",
    label: "Astronaut Claude",
    defaultQuip: "Ready for launch",
    idleSpeed: "2s",
  },
  gardener: {
    id: "gardener",
    sheetNumber: 23,
    src: "/sprites/claude/c23.png",
    label: "Gardener Claude",
    defaultQuip: "Tending new ideas",
    idleSpeed: "2s",
  },
  painter: {
    id: "painter",
    sheetNumber: 28,
    src: "/sprites/claude/c28.png",
    label: "Painter Claude",
    defaultQuip: "Crafting pixel details",
    idleSpeed: "2s",
  },
  alchemist: {
    id: "alchemist",
    sheetNumber: 34,
    src: "/sprites/claude/c34.png",
    label: "Alchemist Claude",
    defaultQuip: "Brewing the stack",
    idleSpeed: "2s",
  },
  arcade: {
    id: "arcade",
    sheetNumber: 36,
    src: "/sprites/claude/c36.png",
    label: "Arcade Claude",
    defaultQuip: "High-score build",
    idleSpeed: "2s",
  },
  coffee: {
    id: "coffee",
    sheetNumber: 37,
    src: "/sprites/claude/c37.png",
    label: "Coffee Claude",
    defaultQuip: "Fueled & focused",
    idleSpeed: "2s",
  },
  drummer: {
    id: "drummer",
    sheetNumber: 40,
    src: "/sprites/claude/c40.png",
    label: "Drummer Claude",
    defaultQuip: "Keeping the rhythm",
    idleSpeed: "2s",
  },
  reader: {
    id: "reader",
    sheetNumber: 45,
    src: "/sprites/claude/c45.png",
    label: "Reader Claude",
    defaultQuip: "Deep in a good chapter",
    idleSpeed: "2s",
  },
  astronomer: {
    id: "astronomer",
    sheetNumber: 48,
    src: "/sprites/claude/c48.png",
    label: "Astronomer Claude",
    defaultQuip: "Scanning bookmarks",
    idleSpeed: "2s",
  },
  sparkler: {
    id: "sparkler",
    sheetNumber: 50,
    src: "/sprites/claude/c50.png",
    label: "Sparkler Claude",
    defaultQuip: "Cheers to 2027!",
    idleSpeed: "2s",
  },
  explorer: {
    id: "explorer",
    sheetNumber: 18,
    src: "/sprites/claude/c18.png",
    label: "Explorer Claude",
    defaultQuip: "Charting new horizons",
    idleSpeed: "2s",
  },
  hammock: {
    id: "hammock",
    sheetNumber: 26,
    src: "/sprites/claude/c26.png",
    label: "Hammock Claude",
    defaultQuip: "Recharging offline",
    idleSpeed: "2s",
  },
  juggler: {
    id: "juggler",
    sheetNumber: 31,
    src: "/sprites/claude/c31.png",
    label: "Juggler Claude",
    defaultQuip: "Balancing craft & speed",
    idleSpeed: "2s",
  },
  knight: {
    id: "knight",
    sheetNumber: 38,
    src: "/sprites/claude/c38.png",
    label: "Knight Claude",
    defaultQuip: "Sharpening the craft",
    idleSpeed: "2s",
  },
  builder: {
    id: "builder",
    sheetNumber: 39,
    src: "/sprites/claude/c39.png",
    label: "Builder Claude",
    defaultQuip: "Hammering out commits",
    idleSpeed: "2s",
  },
};
