"use client";

import type { ReactNode } from "react";
import { EditorialReveal } from "@/app/components/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  rise?: number;
  as?: "div" | "li";
}

/**
 * Calm editorial reveal wrapper backed by `@/app/components/motion`.
 * Preserves legacy landing Reveal API with once-only IntersectionObserver motion.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  rise = 12,
  as = "div",
}: RevealProps) {
  return (
    <EditorialReveal
      as={as}
      className={className}
      delay={delay}
      offsetY={rise}
    >
      {children}
    </EditorialReveal>
  );
}
