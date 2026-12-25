"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger delay (ms) applied once the element enters the viewport. */
  delay?: number;
  /** Vertical travel distance (px) before settling. */
  rise?: number;
  /** Render element. Use "li" when the reveal sits directly inside an <ol>/<ul>. */
  as?: "div" | "li";
}

/**
 * Calm scroll-triggered reveal. Sits silent until the element is roughly
 * 12% visible, then eases up exactly once. Honors `prefers-reduced-motion`
 * by rendering fully visible immediately.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  rise = 14,
  as = "div",
}: RevealProps) {
  const divRef = useRef<HTMLDivElement>(null);
  const liRef = useRef<HTMLLIElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = as === "li" ? liRef.current : divRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = window.requestAnimationFrame(() => setShown(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [as]);

  const style: CSSProperties = {
    opacity: shown ? 1 : 0,
    transform: shown ? "none" : `translate3d(0, ${rise}px, 0)`,
    transitionProperty: "opacity, transform",
    transitionDuration: "240ms",
    transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
    transitionDelay: `${Math.min(delay, 120)}ms`,
    willChange: shown ? "auto" : "opacity, transform",
  };

  if (as === "li") {
    return (
      <li ref={liRef} className={className} style={style}>
        {children}
      </li>
    );
  }

  return (
    <div ref={divRef} className={className} style={style}>
      {children}
    </div>
  );
}
