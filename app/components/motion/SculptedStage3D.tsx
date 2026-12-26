"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/app/lib/cn";
import styles from "./motion.module.css";

export interface SculptedStage3DProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  /** Gentle calm idle float (`translate3d(0, -6px, 0)`). Default: false. */
  float?: boolean;
  /** Subtle dark-mode edge vignette & hairline frame. Default: true. */
  vignette?: boolean;
  /** Maximum pointer tilt in degrees (clamped to 0–4.5). Default: 4.5. */
  maxTilt?: number;
}

/**
 * Resend-inspired living 3D sculptural frame.
 * - Perspective tilt (`perspective(1000px)`) clamped to ±4.5deg and gated
 *   strictly behind `(hover: hover) and (pointer: fine)` and reduced motion.
 * - Smooth rAF lerp updates write `--rx`, `--ry`, `--gx`, `--gy` directly to
 *   DOM refs with zero React re-renders per pointer frame.
 * - Drifting glass specular highlight sweep + optional idle float breath,
 *   both paused automatically off-screen and when `document.hidden` is true.
 */
export function SculptedStage3D({
  children,
  className,
  innerClassName,
  float = false,
  vignette = true,
  maxTilt = 4.5,
}: SculptedStage3DProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canTiltRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const currentRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const targetRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [paused, setPaused] = useState(false);

  const clampedMaxTilt = Math.min(Math.max(maxTilt, 0), 4.5);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const hoverQuery = window.matchMedia?.("(hover: hover) and (pointer: fine)");
    const reducedQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");

    const syncTiltCapability = () => {
      canTiltRef.current =
        clampedMaxTilt > 0 &&
        Boolean(hoverQuery?.matches) &&
        !reducedQuery?.matches;

      if (!canTiltRef.current && frameRef.current) {
        delete frameRef.current.dataset.tilting;
        frameRef.current.style.setProperty("--rx", "0deg");
        frameRef.current.style.setProperty("--ry", "0deg");
      }
    };

    syncTiltCapability();

    const addListener = (mq: MediaQueryList | undefined, fn: () => void) => {
      if (!mq) return () => {};
      if (typeof mq.addEventListener === "function") {
        mq.addEventListener("change", fn);
        return () => mq.removeEventListener("change", fn);
      }
      mq.addListener(fn);
      return () => mq.removeListener(fn);
    };

    const rmHover = addListener(hoverQuery, syncTiltCapability);
    const rmReduced = addListener(reducedQuery, syncTiltCapability);

    let inView = true;
    let tabVisible = document.visibilityState !== "hidden";

    const syncPaused = () => {
      setPaused(!inView || !tabVisible);
    };

    const onVisibility = () => {
      tabVisible = document.visibilityState !== "hidden";
      syncPaused();
    };

    let observer: IntersectionObserver | null = null;
    if (outerRef.current && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          syncPaused();
        },
        { rootMargin: "120px 0px" },
      );
      observer.observe(outerRef.current);
    }

    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      rmHover();
      rmReduced();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [clampedMaxTilt]);

  const tick = () => {
    rafRef.current = null;
    const frame = frameRef.current;
    if (!frame) return;

    const cur = currentRef.current;
    const tgt = targetRef.current;
    const lerp = 0.16;

    cur.rx += (tgt.rx - cur.rx) * lerp;
    cur.ry += (tgt.ry - cur.ry) * lerp;
    cur.gx += (tgt.gx - cur.gx) * lerp;
    cur.gy += (tgt.gy - cur.gy) * lerp;

    frame.style.setProperty("--rx", `${cur.rx.toFixed(2)}deg`);
    frame.style.setProperty("--ry", `${cur.ry.toFixed(2)}deg`);
    frame.style.setProperty("--gx", `${cur.gx.toFixed(1)}%`);
    frame.style.setProperty("--gy", `${cur.gy.toFixed(1)}%`);

    const remaining =
      Math.abs(tgt.rx - cur.rx) +
      Math.abs(tgt.ry - cur.ry) +
      Math.abs(tgt.gx - cur.gx) * 0.05 +
      Math.abs(tgt.gy - cur.gy) * 0.05;

    if (remaining > 0.03) {
      rafRef.current = window.requestAnimationFrame(tick);
    }
  };

  const scheduleTick = () => {
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(tick);
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!canTiltRef.current || event.pointerType === "touch") return;
    const frame = frameRef.current;
    if (!frame) return;

    const rect = frame.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    const ny = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);

    // Offset centered in [-0.5, 0.5] mapped cleanly within ±clampedMaxTilt
    targetRef.current.ry = (nx - 0.5) * 2 * clampedMaxTilt;
    targetRef.current.rx = (0.5 - ny) * 2 * clampedMaxTilt;
    targetRef.current.gx = nx * 100;
    targetRef.current.gy = ny * 100;

    frame.dataset.tilting = "true";
    scheduleTick();
  };

  const resetTilt = () => {
    const frame = frameRef.current;
    if (frame) {
      delete frame.dataset.tilting;
    }
    targetRef.current.rx = 0;
    targetRef.current.ry = 0;
    targetRef.current.gx = 50;
    targetRef.current.gy = 50;
    scheduleTick();
  };

  return (
    <div
      ref={outerRef}
      className={cn(
        styles.stage3dOuter,
        float && styles.stage3dFloat,
        paused && styles.stage3dPaused,
        className,
      )}
    >
      <div
        ref={frameRef}
        className={cn(
          styles.stage3dFrame,
          vignette && styles.stage3dVignette,
        )}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        onPointerCancel={resetTilt}
      >
        <div className={cn(styles.stage3dInner, innerClassName)}>
          {children}
        </div>
        <div className={styles.stage3dSpecular} aria-hidden="true">
          <div className={styles.stage3dSheen} />
        </div>
        <div className={styles.stage3dPointerGlow} aria-hidden="true" />
      </div>
    </div>
  );
}
