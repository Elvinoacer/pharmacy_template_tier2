"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/app/lib/cn";
import { TwinkleField } from "./TwinkleField";
import styles from "./motion.module.css";

export type AtmosphericCanvasVariant = "hero" | "vault" | "subtle";

export interface AtmosphericCanvasProps {
  /** Calibrated surface mood. "vault" enforces obsidian dark-band contrast. */
  variant?: AtmosphericCanvasVariant;
  /** Optional delicate deterministic micro-glint starfield overlay. */
  twinkle?: boolean;
  className?: string;
}

/**
 * Calibrated Midnight Sapphire + Warm Amber-Copper radial aurora pools.
 * - Strictly `pointer-events: none; z-index: 0` inside an `isolation: isolate` parent.
 * - Zero animated `filter: blur()`; softness is baked into wide radial stops.
 * - Light canvas stays bright/crisp over `#faf8f4` (<= 8% wash); dark stays <= 14%.
 * - Drift pauses on mobile (`<768px`), off-screen, hidden tabs, and reduced motion.
 */
export function AtmosphericCanvas({
  variant = "hero",
  twinkle = false,
  className,
}: AtmosphericCanvasProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof window === "undefined") return;

    let inView = true;
    let tabVisible = document.visibilityState !== "hidden";

    const sync = () => {
      setPaused(!inView || !tabVisible);
    };

    const onVisibility = () => {
      tabVisible = document.visibilityState !== "hidden";
      sync();
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          sync();
        },
        { rootMargin: "120px 0px" },
      );
      observer.observe(node);
    }

    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn(
        styles.atmoRoot,
        paused && styles.atmoPaused,
        className,
      )}
    >
      {variant === "hero" && (
        <>
          <div className={cn(styles.atmoPool, styles.atmoHeroCool, styles.atmoDriftA)} />
          <div className={cn(styles.atmoPool, styles.atmoHeroWarm, styles.atmoDriftB)} />
        </>
      )}

      {variant === "vault" && (
        <>
          <div className={cn(styles.atmoPool, styles.atmoVaultCool, styles.atmoDriftA)} />
          <div className={cn(styles.atmoPool, styles.atmoVaultWarm, styles.atmoDriftB)} />
        </>
      )}

      {variant === "subtle" && (
        <div className={cn(styles.atmoPool, styles.atmoSubtleCool, styles.atmoDriftA)} />
      )}

      {twinkle && (
        <TwinkleField
          count={variant === "vault" ? 26 : 18}
          tone={variant === "vault" ? "dark" : "auto"}
        />
      )}
    </div>
  );
}
