"use client";

import React, { useEffect, useRef, useState } from "react";

export interface LivePreviewVideoProps {
  src: string;
  className?: string;
  /** Pauses playback when false (e.g. background deck card or closed popover). */
  active?: boolean;
}

/**
 * Viewport-gated looping preview video layered cleanly over a static <Image />.
 * - Lazy-assigns src only once within 120px of the viewport
 * - Auto-pauses when scrolled offscreen or inactive
 * - Disables completely under prefers-reduced-motion or Save-Data
 * - Fades in smoothly once playing so the static cover never flashes
 */
export function LivePreviewVideo({
  src,
  className = "",
  active = true,
}: LivePreviewVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [allowed, setAllowed] = useState(false);
  const [inView, setInView] = useState(false);
  const [readySrc, setReadySrc] = useState<string | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData
    );

    const update = () => setAllowed(!reduced.matches && !saveData);
    update();

    reduced.addEventListener("change", update);
    return () => reduced.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!allowed) return;
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setInView(Boolean(entry?.isIntersecting));
      },
      { rootMargin: "120px 0px" }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [allowed]);

  useEffect(() => {
    if (!allowed) return;
    const video = videoRef.current;
    if (!video) return;

    if (inView && active) {
      if (video.dataset.loadedSrc !== src) {
        video.dataset.loadedSrc = src;
        video.src = src;
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    } else {
      video.pause();
    }
  }, [allowed, inView, active, src]);

  if (!allowed) return null;

  const isVisible = readySrc === src;

  return (
    <video
      ref={videoRef}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={() => setReadySrc(src)}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ease-out ${
        isVisible ? "opacity-100" : "opacity-0"
      } ${className}`}
    />
  );
}

export default LivePreviewVideo;
