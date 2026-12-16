/**
 * Canonical motion timings and tactile interaction presets for Afyvia.
 * Keeps animations GPU-composited (transform + opacity) and 60fps on mobile.
 */

export const MOTION_EASE = {
  spring: "cubic-bezier(0.22, 1, 0.36, 1)",
  editorial: "cubic-bezier(0.16, 1, 0.3, 1)",
  out: "cubic-bezier(0, 0, 0.2, 1)",
} as const;

export const MOTION_DURATION_MS = {
  fast: 140,
  base: 220,
  editorial: 520,
} as const;

export const TACTILE_PRESS_CLASS =
  "afyvia-tactile active:scale-[0.975] disabled:active:scale-100";

export const INTERACTIVE_CARD_CLASS =
  "transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--elev-2)]";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
