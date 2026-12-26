"use client";

import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/app/lib/cn";
import styles from "./motion.module.css";

export interface GuidedReadingStatementProps {
  /** Editorial statement whose words illuminate sequentially as the reader scrolls. */
  text: string;
  /** Words highlighted in display italic accent tone (case-insensitive, punctuation-trimmed). */
  accentWords?: ReadonlyArray<string>;
  /** Optional eyebrow label rendered above the statement. */
  eyebrow?: string;
  className?: string;
}

function normalizeWord(word: string): string {
  return word.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
}

/**
 * Scroll-scrubbed editorial statement where words illuminate sequentially
 * (`opacity: 0.24 -> 1.0`) via a single passive rAF scroll listener.
 * - SSR markup renders at full `opacity: 1` so SEO, no-JS, and fast scanners
 *   never see dimmed text.
 * - Under `prefers-reduced-motion: reduce`, words stay permanently at `opacity: 1`.
 */
export function GuidedReadingStatement({
  text,
  accentWords,
  eyebrow,
  className,
}: GuidedReadingStatementProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const words = useMemo(() => {
    const tokens = text.trim().split(/\s+/).filter(Boolean);
    const accentSet = new Set(
      (accentWords ?? []).map(normalizeWord).filter(Boolean),
    );
    return tokens.map((token) => ({
      token,
      accent: accentSet.has(normalizeWord(token)),
    }));
  }, [text, accentWords]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof window === "undefined" || words.length === 0) {
      return;
    }

    const reducedQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");

    const resetWordsOpaque = () => {
      for (const el of wordRefs.current) {
        if (el) el.style.opacity = "1";
      }
    };

    if (reducedQuery?.matches) {
      resetWordsOpaque();
      return;
    }

    let rafId: number | null = null;
    const minOpacity = 0.24;
    const total = words.length;
    const rampSpan = Math.max(0.18, 2.2 / Math.max(total, 1));

    const update = () => {
      rafId = null;
      if (reducedQuery?.matches) {
        resetWordsOpaque();
        return;
      }

      const rect = section.getBoundingClientRect();
      const viewH = window.innerHeight || 1;
      const startY = viewH * 0.88;
      const endY = viewH * 0.32;
      const span = Math.max(startY - endY + rect.height * 0.35, 1);
      const rawProgress = (startY - rect.top) / span;
      const progress = Math.min(Math.max(rawProgress, 0), 1);

      for (let i = 0; i < total; i += 1) {
        const el = wordRefs.current[i];
        if (!el) continue;
        const wordStart = (i / total) * (1 - rampSpan);
        const local = Math.min(Math.max((progress - wordStart) / rampSpan, 0), 1);
        const opacity = minOpacity + (1 - minOpacity) * local;
        el.style.opacity = opacity.toFixed(3);
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const onReducedChange = () => {
      if (reducedQuery?.matches) {
        resetWordsOpaque();
      } else {
        onScroll();
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    if (reducedQuery && typeof reducedQuery.addEventListener === "function") {
      reducedQuery.addEventListener("change", onReducedChange);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (reducedQuery && typeof reducedQuery.removeEventListener === "function") {
        reducedQuery.removeEventListener("change", onReducedChange);
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [words.length]);

  if (words.length === 0) return null;

  return (
    <div
      ref={sectionRef}
      className={cn(styles.readingSection, className)}
    >
      {eyebrow && (
        <p className={styles.readingEyebrow}>
          <span className={styles.storyEyebrowRule} aria-hidden="true" />
          <span>{eyebrow}</span>
        </p>
      )}
      <p className={styles.readingStatement}>
        {words.map((item, index) => (
          <span key={`${item.token}-${index}`}>
            <span
              ref={(el) => {
                wordRefs.current[index] = el;
              }}
              className={cn(
                styles.readingWord,
                item.accent && styles.readingWordAccent,
              )}
            >
              {item.token}
            </span>
            {index < words.length - 1 ? " " : null}
          </span>
        ))}
      </p>
    </div>
  );
}
