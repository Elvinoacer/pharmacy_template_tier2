"use client";

import { useRef, type ReactNode } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Pointer-tracked radial highlight. The card surface stays calm until a
 * cursor arrives, then a soft brand-tinted spotlight follows it. The
 * `--spot-x` / `--spot-y` custom properties cascade to any descendant
 * surface that consumes them (see `.spotlightSurface`).
 */
export default function SpotlightCard({
  children,
  className = "",
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  };

  return (
    <div ref={ref} className={className} onPointerMove={handlePointerMove}>
      {children}
    </div>
  );
}
