"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/app/lib/cn";
import styles from "./motion.module.css";

export interface ScrollProgressRailProps {
  className?: string;
}

/**
 * Ultra-subtle 2px editorial scroll progress bar pinned to the top viewport edge.
 * Uses native CSS `animation-timeline: scroll(root)` when supported, falling back
 * to a passive rAF-throttled scroll listener with zero React re-renders.
 */
export function ScrollProgressRail({ className }: ScrollProgressRailProps) {
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = fillRef.current;
    if (!el || typeof window === "undefined") return;

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion) {
      el.style.setProperty("--scroll-progress", "0");
      return;
    }

    const supportsScrollTimeline =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("animation-timeline", "scroll(root)");

    if (supportsScrollTimeline) {
      return;
    }

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(Math.max(window.scrollY / scrollable, 0), 1) : 0;
      el.style.setProperty("--scroll-progress", String(progress));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className={cn(styles.rail, className)}
      aria-hidden="true"
      data-scroll-progress-rail=""
    >
      <div
        ref={fillRef}
        className={cn(styles.railFill, styles.railFillNative)}
      />
    </div>
  );
}
