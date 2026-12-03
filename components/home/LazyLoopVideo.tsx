"use client";

import { useEffect, useRef } from "react";

interface LazyLoopVideoProps {
  src: string;
  poster: string;
  className?: string;
}

/**
 * Muted looping preview that only downloads and plays while near the viewport.
 * Respects prefers-reduced-motion by showing the poster frame only.
 */
export function LazyLoopVideo({ src, poster, className }: LazyLoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!video.src) video.src = src;
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      className={className}
      aria-hidden
    />
  );
}
