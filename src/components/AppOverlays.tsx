"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePresentationMode } from "@/features/presentation-modes/context/PresentationModeContext";
import { isNewYearSeason } from "@/features/new-year-fireworks/isNewYearSeason";

const DustCanvas = dynamic(
  () => import("@/components/DustCanvas").then((m) => m.DustCanvas),
  { ssr: false }
);

const FlickeringGrid = dynamic(
  () => import("@/components/FlickeringGrid").then((m) => m.FlickeringGrid),
  { ssr: false }
);

const StarsBackground = dynamic(
  () => import("@/components/StarsBackground").then((m) => m.StarsBackground),
  { ssr: false }
);

const NewYearFireworksCanvas = dynamic(
  () =>
    import("@/features/new-year-fireworks/NewYearFireworksCanvas").then(
      (m) => m.NewYearFireworksCanvas
    ),
  { ssr: false }
);

const ChatWidget = dynamic(
  () => import("@/components/ChatWidget").then((m) => m.ChatWidget),
  { ssr: false }
);

const NavigationDock = dynamic(
  () => import("@/components/NavigationDock").then((m) => m.NavigationDock),
  { ssr: false }
);

import { usePathname } from "next/navigation";

const MouseTourGuide = dynamic(
  () => import("@/components/MouseTourGuide").then((m) => m.MouseTourGuide),
  { ssr: false }
);

const PortfolioGuideModal = dynamic(
  () => import("@/features/portfolio-guide/PortfolioGuideModal").then((m) => m.PortfolioGuideModal),
  { ssr: false }
);

export function AppOverlays() {
  const pathname = usePathname();
  const { mode, starsEnabled, gridEnabled } = usePresentationMode();
  const [newYearActive, setNewYearActive] = useState(false);

  useEffect(() => {
    setNewYearActive(isNewYearSeason());
  }, []);

  const isArtisan = mode === "agent" || pathname === "/artisan";

  if (isArtisan) {
    return (
      <>
        <ChatWidget />
        <PortfolioGuideModal />
        <MouseTourGuide />
      </>
    );
  }

  return (
    <>
      {/* 1. Global Flickering Blueprint Grid Layer (Behind stars and content) */}
      {gridEnabled && <FlickeringGrid />}

      {/* 2. Ambient Global Stars Background Canvas (Fixed behind content) */}
      {starsEnabled && <StarsBackground />}

      {/* 2.5 Seasonal Pixel-Art New Year Fireworks Background (Standard mode only, Dec 29 – Jan 3) */}
      {mode === "default" && newYearActive && <NewYearFireworksCanvas />}

      {/* 3. AI Assistant Chat Widget */}
      <ChatWidget />

      {/* 4. High-Performance Canvas for Snap Dust Disintegration */}
      <DustCanvas />

      {/* 5. Persistent Floating Navigation Dock */}
      <NavigationDock />

      {/* 6. Portfolio Field Guide Note & Re-open Trigger */}
      <PortfolioGuideModal />

      {/* 7. Autonomous Mouse Tour Guide System */}
      <MouseTourGuide />
    </>
  );
}

export default AppOverlays;
