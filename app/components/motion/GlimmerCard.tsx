"use client";

import {
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/app/lib/cn";
import styles from "./motion.module.css";

export type GlimmerCardElement = "div" | "article";

export interface GlimmerCardProps extends HTMLAttributes<HTMLElement> {
  /** Semantic element wrapper. Default: "div". */
  as?: GlimmerCardElement;
  /** Enables a subtle slow-rotating 1px border glimmer sweep for highlighted cards. */
  featured?: boolean;
  children: ReactNode;
}

/**
 * Resend/Neon-inspired precision card with a 1px luminous hairline edge
 * (`mask-composite: exclude`) tracking pointer rim radiance.
 * - Pointer tracking runs via rAF directly on DOM refs (zero React re-renders).
 * - Strictly gated behind `(hover: hover) and (pointer: fine)` and reduced motion.
 * - Includes `:focus-within` / `:focus-visible` parity and forced-colors fallback.
 */
export function GlimmerCard({
  as = "div",
  featured = false,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  onPointerCancel,
  ...rest
}: GlimmerCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const coordsRef = useRef({ x: 0, y: 0 });
  const canHoverRef = useRef(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const hoverQuery = window.matchMedia?.("(hover: hover) and (pointer: fine)");
    const reducedQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");

    const updateCapability = () => {
      canHoverRef.current = Boolean(hoverQuery?.matches) && !reducedQuery?.matches;
      if (!canHoverRef.current && cardRef.current) {
        delete cardRef.current.dataset.hovering;
      }
    };

    updateCapability();

    const addListener = (mq: MediaQueryList | undefined, fn: () => void) => {
      if (!mq) return () => {};
      if (typeof mq.addEventListener === "function") {
        mq.addEventListener("change", fn);
        return () => mq.removeEventListener("change", fn);
      }
      mq.addListener(fn);
      return () => mq.removeListener(fn);
    };

    const rmHover = addListener(hoverQuery, updateCapability);
    const rmReduced = addListener(reducedQuery, updateCapability);

    let observer: IntersectionObserver | null = null;
    const node = cardRef.current;
    let inView = true;
    let tabVisible = document.visibilityState !== "hidden";

    const syncPaused = () => {
      setPaused(!inView || !tabVisible);
    };

    const onVisibility = () => {
      tabVisible = document.visibilityState !== "hidden";
      syncPaused();
    };

    if (featured && node && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          syncPaused();
        },
        { rootMargin: "120px 0px" },
      );
      observer.observe(node);
      document.addEventListener("visibilitychange", onVisibility);
    }

    return () => {
      rmHover();
      rmReduced();
      observer?.disconnect();
      if (featured) {
        document.removeEventListener("visibilitychange", onVisibility);
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [featured]);

  const flushCoords = () => {
    rafRef.current = null;
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--mx", `${coordsRef.current.x}px`);
    el.style.setProperty("--my", `${coordsRef.current.y}px`);
    el.dataset.hovering = "true";
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    onPointerMove?.(event);
    if (!canHoverRef.current || event.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    coordsRef.current.x = Math.round(event.clientX - rect.left);
    coordsRef.current.y = Math.round(event.clientY - rect.top);

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(flushCoords);
    }
  };

  const clearHover = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = cardRef.current;
    if (el) {
      delete el.dataset.hovering;
    }
  };

  const handlePointerLeave = (event: ReactPointerEvent<HTMLElement>) => {
    onPointerLeave?.(event);
    clearHover();
  };

  const handlePointerCancel = (event: ReactPointerEvent<HTMLElement>) => {
    onPointerCancel?.(event);
    clearHover();
  };

  const sharedClass = cn(
    styles.glimmerCard,
    featured && paused && styles.glimmerPaused,
    className,
  );

  const innerContent = (
    <>
      {featured && (
        <span className={styles.glimmerFeaturedRing} aria-hidden="true">
          <span className={styles.glimmerFeaturedSpinner} />
        </span>
      )}
      <div className={styles.glimmerCardInner}>{children}</div>
    </>
  );

  if (as === "article") {
    return (
      <article
        ref={(el) => {
          cardRef.current = el;
        }}
        className={sharedClass}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerCancel}
        {...rest}
      >
        {innerContent}
      </article>
    );
  }

  return (
    <div
      ref={(el) => {
        cardRef.current = el;
      }}
      className={sharedClass}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerCancel}
      {...rest}
    >
      {innerContent}
    </div>
  );
}
