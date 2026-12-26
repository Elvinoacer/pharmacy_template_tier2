"use client";

import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Retained for API compatibility; kept non-blocking for immediate legibility. */
  delay?: number;
  rise?: number;
  as?: "div" | "li";
}

/**
 * Calm landing wrapper. Renders immediately legible on frame 0 with no
 * scroll-gating opacity traps or heavy IntersectionObserver overhead on
 * mid-range Android devices.
 */
export default function Reveal({
  children,
  className = "",
  as = "div",
}: RevealProps) {
  if (as === "li") {
    return <li className={className}>{children}</li>;
  }

  return <div className={className}>{children}</div>;
}
