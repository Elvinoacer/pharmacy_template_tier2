"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/app/lib/cn";
import styles from "./motion.module.css";

export type TwinkleTone = "light" | "dark" | "auto";

export interface TwinkleFieldProps {
  /** Number of micro-glints (clamped to 0–28). Default: 22. */
  count?: number;
  /** Color polarity calibration. Use "dark" on midnight vault bands. Default: "auto". */
  tone?: TwinkleTone;
  className?: string;
}

interface GlintSpec {
  id: number;
  leftPct: string;
  topPct: string;
  sizePx: number;
  group: 0 | 1 | 2;
  color: "cool" | "warm" | "peak";
  delaySec: string;
  spark: boolean;
}

function buildDeterministicGlints(count: number): GlintSpec[] {
  const safeCount = Math.min(Math.max(Math.round(count), 0), 28);
  const glints: GlintSpec[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    // Deterministic golden-ratio & prime-ratio scatter — zero Math.random hydration mismatch.
    const rx = ((i * 0.61803398875 + 0.13) % 1);
    const ry = ((i * 0.38196601125 + (i % 7) * 0.11 + 0.07) % 1);
    const leftPct = `${(4 + rx * 92).toFixed(2)}%`;
    const topPct = `${(6 + ry * 88).toFixed(2)}%`;

    // Reserve at most 2-3 tiny 4-point specular glints across the whole field.
    const spark =
      safeCount >= 12 &&
      (i === 3 || i === Math.floor(safeCount * 0.58) || (safeCount >= 24 && i === 19));

    const sizePx = spark ? 7 : i % 4 === 0 ? 2 : 1.5;
    const group = (i % 3) as 0 | 1 | 2;
    const color =
      i % 5 === 0 ? "warm" : i % 3 === 0 ? "peak" : "cool";
    const delaySec = `-${((i * 0.79) % 7.1).toFixed(2)}s`;

    glints.push({
      id: i,
      leftPct,
      topPct,
      sizePx,
      group,
      color,
      delaySec,
      spark,
    });
  }

  return glints;
}

/**
 * Delicate deterministic CSS micro-glint starfield.
 * - Zero `Math.random()` so SSR and client markup match identically.
 * - Pure `opacity` + `transform` shimmer; frozen at calm rest opacity under `prefers-reduced-motion`.
 * - Automatically pauses off-screen and when `document.hidden` is true.
 */
export function TwinkleField({
  count = 22,
  tone = "auto",
  className,
}: TwinkleFieldProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  const glints = useMemo(() => buildDeterministicGlints(count), [count]);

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

  if (glints.length === 0) return null;

  const toneClass =
    tone === "dark"
      ? styles.twinkleToneDark
      : tone === "light"
        ? styles.twinkleToneLight
        : styles.twinkleToneAuto;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn(
        styles.twinkleRoot,
        toneClass,
        paused && styles.twinklePaused,
        className,
      )}
    >
      {glints.map((g) => {
        const groupClass =
          g.group === 0
            ? styles.twinkleGroupA
            : g.group === 1
              ? styles.twinkleGroupB
              : styles.twinkleGroupC;
        const colorClass =
          g.color === "warm"
            ? styles.twinkleColorWarm
            : g.color === "peak"
              ? styles.twinkleColorPeak
              : styles.twinkleColorCool;

        const style: CSSProperties = {
          left: g.leftPct,
          top: g.topPct,
          width: `${g.sizePx}px`,
          height: `${g.sizePx}px`,
          animationDelay: g.delaySec,
        };

        return (
          <span
            key={g.id}
            style={style}
            className={cn(
              styles.twinkleDot,
              g.spark && styles.twinkleDotSpark,
              groupClass,
              colorClass,
            )}
          />
        );
      })}
    </div>
  );
}
