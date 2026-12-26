"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/app/lib/cn";
import styles from "./motion.module.css";

export interface ParallaxFrameProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  /** Maximum vertical parallax travel in pixels (clamped to 14px max). */
  range?: number;
  /** Optional dark-mode edge vignette & brightness calibration for light-canvas plates. */
  vignette?: boolean;
  /** Optional aspect ratio utility class (e.g. "aspect-[4/3]"). */
  aspectClassName?: string;
}

/**
 * Framed media container with calm passive-rAF GPU `translate3d` depth (±14px max).
 * Automatically disabled on narrow mobile viewports (<768px) and when
 * `prefers-reduced-motion: reduce` is enabled.
 */
export function ParallaxFrame({
  children,
  className,
  innerClassName,
  range = 12,
  vignette = true,
  aspectClassName,
}: ParallaxFrameProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const clampedRange = Math.min(Math.max(range, 0), 14);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner || typeof window === "undefined" || clampedRange === 0) {
      return;
    }

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const mobileQuery = window.matchMedia?.("(max-width: 767px)");

    if (reducedMotion) {
      inner.style.setProperty("--py", "0px");
      return;
    }

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      if (mobileQuery?.matches) {
        inner.style.setProperty("--py", "0px");
        return;
      }
      const rect = outer.getBoundingClientRect();
      const viewH = window.innerHeight || 1;
      if (rect.bottom < -120 || rect.top > viewH + 120) return;

      const center = rect.top + rect.height / 2;
      const normalized = (center - viewH / 2) / (viewH / 2 + rect.height / 2);
      const clamped = Math.min(Math.max(normalized, -1), 1);
      const py = Math.round(clamped * clampedRange * 10) / 10;
      inner.style.setProperty("--py", `${py}px`);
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
  }, [clampedRange]);

  return (
    <div
      ref={outerRef}
      className={cn(
        styles.parallaxOuter,
        vignette && styles.parallaxVignette,
        aspectClassName,
        className,
      )}
    >
      <div
        ref={innerRef}
        className={cn(styles.parallaxInner, innerClassName)}
      >
        {children}
      </div>
    </div>
  );
}
