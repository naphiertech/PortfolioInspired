"use client";

import React from "react";
import type { TreeLightMode } from "./christmasTreeState";
import styles from "./ChristmasTreeGutter.module.css";

interface ChristmasTreeSvgProps {
  lightMode: TreeLightMode;
  isDark: boolean;
}

interface ChristmasPresentsSvgProps {
  giftBounceNonce: number;
  lastGiftIndex: number | null;
  isDark: boolean;
}

/**
 * Crisp 2px-grid pixel-art Christmas tree with golden topper star,
 * snow-dusted pine tiers, wooden trunk, and animated ornament lights.
 */
export function ChristmasTreePixelSvg({
  lightMode,
  isDark,
}: ChristmasTreeSvgProps) {
  const modeClass =
    lightMode === "twinkle"
      ? styles.lightsTwinkle
      : lightMode === "steady"
        ? styles.lightsSteady
        : styles.lightsOff;

  return (
    <svg
      viewBox="0 0 68 84"
      width="152"
      height="188"
      shapeRendering="crispEdges"
      className={`${styles.pixelSvg} ${
        isDark ? styles.themeDark : styles.themeLight
      } ${modeClass}`}
      aria-hidden="true"
      focusable="false"
    >
      {/* Golden pixel topper star */}
      <g className={styles.starGroup}>
        <path
          className={styles.starOuter}
          d="M33 2h2v4h-2zM29 6h10v2h-10zM31 8h6v2h-6zM29 10h3v2h-3zM36 10h3v2h-3z"
        />
        <path
          className={styles.starCore}
          d="M33 4h2v2h-2zM31 6h6v2h-6zM32 8h4v2h-4z"
        />
      </g>

      {/* Pine silhouette outline / deep pine shadow */}
      <path
        className={styles.pineDeep}
        d="M32 12h4v2h-4zM28 14h12v4h-12zM24 18h20v4h-20zM26 24h16v2h-16zM22 26h24v4h-24zM18 30h32v4h-32zM16 34h36v3h-36zM20 39h28v2h-28zM16 41h36v4h-36zM12 45h44v4h-44zM10 49h48v4h-48zM14 55h40v2h-40zM10 57h48v4h-48zM6 61h56v5h-56zM4 66h60v4h-60z"
      />

      {/* Mid evergreen foliage layers */}
      <path
        className={styles.pineMid}
        d="M32 14h4v2h-4zM28 16h12v4h-12zM26 20h16v2h-16zM24 26h20v4h-20zM20 30h28v5h-28zM20 41h28v4h-28zM14 45h40v6h-40zM12 57h44v4h-44zM8 61h52v7h-52z"
      />

      {/* Left-lit sunlit pine highlights */}
      <path
        className={styles.pineHighlight}
        d="M30 16h4v4h-4zM26 26h6v4h-6zM22 30h8v3h-8zM18 43h8v4h-8zM14 47h8v3h-8zM10 59h10v4h-10zM8 63h8v3h-8z"
      />

      {/* Crisp pixel snow tufts resting on pine bough tips */}
      <path
        className={styles.snowBody}
        d="M30 12h8v2h-8zM24 20h4v2h-4zM40 20h4v2h-4zM18 32h6v2h-6zM44 32h6v2h-6zM12 47h6v2h-6zM50 47h6v2h-6zM28 50h8v2h-8zM6 64h6v2h-6zM56 64h6v2h-6zM22 66h8v2h-8zM42 66h6v2h-6z"
      />
      <path
        className={styles.snowShade}
        d="M24 22h4v1h-4zM40 22h4v1h-4zM18 34h6v1h-6zM44 34h6v1h-6zM12 49h6v1h-6zM50 49h6v1h-6zM28 52h8v1h-8zM6 66h6v1h-6zM56 66h6v1h-6zM22 68h8v1h-8zM42 68h6v1h-6z"
      />

      {/* Wooden trunk */}
      <rect x="29" y="70" width="10" height="12" className={styles.trunkBody} />
      <rect x="35" y="70" width="4" height="12" className={styles.trunkShadow} />
      <rect x="29" y="70" width="10" height="2" className={styles.trunkTopShadow} />

      {/* Festive garland pixel hints */}
      <path
        className={styles.garland}
        d="M26 24h2v2h-2zM30 26h4v2h-4zM36 28h4v2h-4zM20 42h4v2h-4zM26 44h6v2h-6zM34 46h8v2h-8zM44 48h4v2h-4zM16 58h6v2h-6zM24 60h8v2h-8zM34 62h10v2h-10zM46 60h6v2h-6z"
      />

      {/* Twinkle Group A: Warm gold & festive red */}
      <g className={styles.lightGroupA}>
        <rect x="31" y="18" width="3" height="3" className={styles.bulbGold} />
        <rect x="36" y="29" width="3" height="3" className={styles.bulbRed} />
        <rect x="23" y="34" width="3" height="3" className={styles.bulbGold} />
        <rect x="43" y="42" width="3" height="3" className={styles.bulbRed} />
        <rect x="19" y="49" width="3" height="3" className={styles.bulbRed} />
        <rect x="31" y="57" width="3" height="3" className={styles.bulbGold} />
        <rect x="49" y="60" width="3" height="3" className={styles.bulbGold} />
        <rect x="14" y="62" width="3" height="3" className={styles.bulbRed} />
      </g>

      {/* Twinkle Group B: Ice-cyan & warm white */}
      <g className={styles.lightGroupB}>
        <rect x="26" y="27" width="3" height="3" className={styles.bulbCyan} />
        <rect x="39" y="35" width="3" height="3" className={styles.bulbWhite} />
        <rect x="31" y="42" width="3" height="3" className={styles.bulbCyan} />
        <rect x="44" y="51" width="3" height="3" className={styles.bulbWhite} />
        <rect x="23" y="58" width="3" height="3" className={styles.bulbCyan} />
        <rect x="39" y="63" width="3" height="3" className={styles.bulbRed} />
        <rect x="53" y="65" width="3" height="3" className={styles.bulbCyan} />
      </g>
    </svg>
  );
}

/**
 * Crisp pixel-art snowy base mound with 3 wrapped holiday presents and
 * animated click-burst sparkles.
 */
export function ChristmasPresentsPixelSvg({
  giftBounceNonce,
  lastGiftIndex,
  isDark,
}: ChristmasPresentsSvgProps) {
  return (
    <svg
      viewBox="0 0 68 24"
      width="152"
      height="52"
      shapeRendering="crispEdges"
      className={`${styles.pixelSvg} ${
        isDark ? styles.themeDark : styles.themeLight
      }`}
      aria-hidden="true"
      focusable="false"
    >
      {/* Snowy base mound beneath the tree & presents */}
      <path
        className={styles.snowRim}
        d="M8 16h52v1h-52zM4 17h60v5h-60z"
      />
      <path
        className={styles.snowBody}
        d="M10 17h48v2h-48zM6 19h56v2h-56z"
      />
      <path
        className={styles.snowShade}
        d="M12 20h44v1h-44z"
      />

      {/* Gift 0 (Left): Crimson box + Gold ribbon */}
      <g
        key={`gift0-${lastGiftIndex === 0 ? giftBounceNonce : 0}`}
        className={
          giftBounceNonce > 0 && lastGiftIndex === 0 ? styles.giftBounce : undefined
        }
      >
        <rect x="11" y="7" width="14" height="12" className={styles.giftRedBody} />
        <rect x="21" y="7" width="4" height="12" className={styles.giftRedShadow} />
        <rect x="10" y="7" width="16" height="3" className={styles.giftRedLid} />
        {/* Gold ribbon & bow */}
        <rect x="17" y="7" width="2" height="12" className={styles.giftGoldRibbon} />
        <rect x="14" y="4" width="3" height="3" className={styles.giftGoldRibbon} />
        <rect x="19" y="4" width="3" height="3" className={styles.giftGoldRibbon} />
      </g>

      {/* Gift 1 (Center-Right): Ice-Blue box + White ribbon */}
      <g
        key={`gift1-${lastGiftIndex === 1 ? giftBounceNonce : 0}`}
        className={
          giftBounceNonce > 0 && lastGiftIndex === 1 ? styles.giftBounce : undefined
        }
      >
        <rect x="30" y="9" width="13" height="10" className={styles.giftBlueBody} />
        <rect x="39" y="9" width="4" height="10" className={styles.giftBlueShadow} />
        <rect x="29" y="9" width="15" height="2" className={styles.giftBlueLid} />
        {/* Crisp white ribbon & bow */}
        <rect x="35" y="9" width="2" height="10" className={styles.giftWhiteRibbon} />
        <rect x="32" y="6" width="3" height="3" className={styles.giftWhiteRibbon} />
        <rect x="37" y="6" width="3" height="3" className={styles.giftWhiteRibbon} />
      </g>

      {/* Gift 2 (Far Right): Warm Cream box + Festive Red ribbon */}
      <g
        key={`gift2-${lastGiftIndex === 2 ? giftBounceNonce : 0}`}
        className={
          giftBounceNonce > 0 && lastGiftIndex === 2 ? styles.giftBounce : undefined
        }
      >
        <rect x="46" y="10" width="11" height="9" className={styles.giftCreamBody} />
        <rect x="54" y="10" width="3" height="9" className={styles.giftCreamShadow} />
        <rect x="45" y="10" width="13" height="2" className={styles.giftCreamLid} />
        {/* Red ribbon & bow */}
        <rect x="51" y="10" width="2" height="9" className={styles.giftRedRibbon} />
        <rect x="49" y="8" width="2" height="2" className={styles.giftRedRibbon} />
        <rect x="53" y="8" width="2" height="2" className={styles.giftRedRibbon} />
      </g>

      {/* Joyful pixel sparkles on gift click */}
      {giftBounceNonce > 0 && (
        <g key={`sp-${giftBounceNonce}`} className={styles.giftSparkles}>
          <rect x="16" y="0" width="2" height="2" className={styles.sparkGold} />
          <rect x="35" y="1" width="2" height="2" className={styles.sparkRed} />
          <rect x="51" y="2" width="2" height="2" className={styles.sparkCyan} />
        </g>
      )}
    </svg>
  );
}
