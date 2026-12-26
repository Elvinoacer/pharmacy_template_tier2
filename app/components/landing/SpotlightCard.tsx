import type { ReactNode } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Safe pass-through wrapper kept for import compatibility.
 * Cursor-tracking radial spotlight glow was retired in favor of calm solid cards.
 */
export default function SpotlightCard({
  children,
  className = "",
}: SpotlightCardProps) {
  return <div className={className}>{children}</div>;
}
