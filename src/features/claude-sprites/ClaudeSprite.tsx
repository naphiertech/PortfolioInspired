"use client";

import React, { useEffect, useRef, useState } from "react";
import { useUISound } from "@/context/SoundContext";
import { CLAUDE_SPRITES, type ClaudeSpriteId } from "./spriteCatalog";
import styles from "./ClaudeSprite.module.css";

type SpriteState = "idle" | "touch" | "hit";

export interface ClaudeSpriteProps {
  id: ClaudeSpriteId;
  /** Desktop pixel size (square). Defaults to 48px. */
  size?: number;
  /** Mobile (<640px) pixel size (square). Defaults to ~80% of desktop size. */
  mobileSize?: number;
  /** "vivid" for Standard & Artisan; "muted" starts grayscale and blooms color on hover (Focus & Minimal). */
  tone?: "vivid" | "muted";
  /** Horizontally mirror the sprite so it faces inward toward adjacent content. */
  flip?: boolean;
  /** Optional contextual tooltip message shown on hover/focus/click. */
  quip?: string;
  /** Alignment of hover quip bubble to avoid clipping near edges. */
  quipAlign?: "center" | "left" | "right";
  /** Optional CSS classes for anchoring/positioning inside parent containers. */
  className?: string;
}

/**
 * ClaudeSprite
 *
 * Stationary, scroll-anchored pixel-art Claude mascot adapted from claudesprites (MIT).
 * Never walks or tracks the mouse across the viewport:
 *  - Rests in its `idle` loop where positioned
 *  - Plays its `touch` reaction when hovered or keyboard-focused
 *  - Plays a 750ms `hit` reaction + soft SoundContext cue when clicked/tapped
 */
export function ClaudeSprite({
  id,
  size = 48,
  mobileSize,
  tone = "vivid",
  flip = false,
  quip,
  quipAlign = "center",
  className = "",
}: ClaudeSpriteProps) {
  const meta = CLAUDE_SPRITES[id];
  const { playHover, playClick } = useUISound();
  const [state, setState] = useState<SpriteState>("idle");
  const isHoveredRef = useRef(false);
  const hitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (hitTimerRef.current) clearTimeout(hitTimerRef.current);
    };
  }, []);

  const handleEnter = () => {
    isHoveredRef.current = true;
    playHover();
    setState((prev) => (prev === "hit" ? "hit" : "touch"));
  };

  const handleLeave = () => {
    isHoveredRef.current = false;
    setState((prev) => (prev === "hit" ? "hit" : "idle"));
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    playClick();
    setState("hit");

    if (hitTimerRef.current) clearTimeout(hitTimerRef.current);
    hitTimerRef.current = setTimeout(() => {
      hitTimerRef.current = null;
      setState(isHoveredRef.current ? "touch" : "idle");
    }, 760);
  };

  const resolvedMobileSize = mobileSize ?? Math.max(32, Math.round(size * 0.8));
  const resolvedQuip = quip ?? meta.defaultQuip;

  const stateClass =
    state === "hit" ? styles.hit : state === "touch" ? styles.touch : styles.idle;

  const quipAlignClass =
    quipAlign === "left"
      ? styles.quipLeft
      : quipAlign === "right"
      ? styles.quipRight
      : "";

  return (
    <button
      type="button"
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
      onClick={handleClick}
      aria-label={`${meta.label} — ${resolvedQuip}`}
      data-claude-sprite={id}
      data-state={state}
      style={
        {
          "--cs-size": `${size}px`,
          "--cs-mobile-size": `${resolvedMobileSize}px`,
          "--cs-idle-speed": meta.idleSpeed,
          "--cs-url": `url("${meta.src}")`,
        } as React.CSSProperties
      }
      className={`${styles.root} ${tone === "muted" ? styles.muted : ""} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`${styles.sprite} ${stateClass} ${flip ? styles.flipped : ""}`}
      />
      <span aria-hidden="true" className={`${styles.quip} ${quipAlignClass}`}>
        {resolvedQuip}
      </span>
    </button>
  );
}

export default ClaudeSprite;
