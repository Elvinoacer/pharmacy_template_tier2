"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/app/lib/cn";
import styles from "./motion.module.css";

export type EditorialRevealElement =
  | "div"
  | "section"
  | "article"
  | "li"
  | "header"
  | "figure";

export interface EditorialRevealProps {
  children: ReactNode;
  className?: string;
  /** Transition delay in milliseconds (capped conservatively at 400ms for calm pacing). */
  delay?: number;
  /** Vertical start offset in pixels for GPU translate3d entrance. */
  offsetY?: number;
  /** Render immediately visible (recommended for above-the-fold LCP content). */
  immediate?: boolean;
  /** Semantic wrapper element. */
  as?: EditorialRevealElement;
  id?: string;
}

/**
 * Calm once-only viewport entrance using IntersectionObserver (`opacity` + `translate3d`).
 * Immediately reveals elements already above the fold, when IntersectionObserver is
 * unavailable, or when `prefers-reduced-motion: reduce` is enabled.
 */
export function EditorialReveal({
  children,
  className,
  delay = 0,
  offsetY = 14,
  immediate = false,
  as = "div",
  id,
}: EditorialRevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate || visible) return;

    const node = ref.current;
    if (!node || typeof window === "undefined") {
      setVisible(true);
      return;
    }

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate, visible]);

  const style: CSSProperties = {
    "--reveal-delay": `${Math.min(Math.max(delay, 0), 400)}ms`,
    "--reveal-y": `${Math.min(Math.max(offsetY, 0), 28)}px`,
  } as CSSProperties;

  const sharedProps = {
    id,
    style,
    className: cn(styles.reveal, visible && styles.revealVisible, className),
  };

  switch (as) {
    case "section":
      return (
        <section ref={ref as React.RefObject<HTMLElement>} {...sharedProps}>
          {children}
        </section>
      );
    case "article":
      return (
        <article ref={ref as React.RefObject<HTMLElement>} {...sharedProps}>
          {children}
        </article>
      );
    case "li":
      return (
        <li ref={ref as React.RefObject<HTMLLIElement>} {...sharedProps}>
          {children}
        </li>
      );
    case "header":
      return (
        <header ref={ref as React.RefObject<HTMLElement>} {...sharedProps}>
          {children}
        </header>
      );
    case "figure":
      return (
        <figure ref={ref as React.RefObject<HTMLElement>} {...sharedProps}>
          {children}
        </figure>
      );
    default:
      return (
        <div ref={ref as React.RefObject<HTMLDivElement>} {...sharedProps}>
          {children}
        </div>
      );
  }
}
