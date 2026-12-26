import type { HTMLAttributes } from "react";
import { cn } from "@/app/lib/cn";

export type BadgeTone =
  | "neutral"
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "warm"
  | "info";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  dot?: boolean;
  /** Retained for API compatibility; dots render statically to avoid false real-time telemetry cues. */
  pulse?: boolean;
}

const TONE_STYLES: Record<BadgeTone, string> = {
  neutral:
    "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]",
  brand:
    "bg-[var(--brand-soft)] text-[var(--brand-primary)] border-transparent",
  success:
    "bg-[var(--status-success-soft)] text-[var(--status-success)] border-transparent",
  warning:
    "bg-[var(--status-warning-soft)] text-[var(--status-warning)] border-transparent",
  danger:
    "bg-[var(--status-danger-soft)] text-[var(--status-danger)] border-transparent",
  warm:
    "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)] border-transparent",
  info:
    "bg-[var(--status-info-soft)] text-[var(--status-info)] border-transparent",
};

const DOT_STYLES: Record<BadgeTone, string> = {
  neutral: "bg-[var(--text-tertiary)]",
  brand: "bg-[var(--brand-primary)]",
  success: "bg-[var(--status-success)]",
  warning: "bg-[var(--status-warning)]",
  danger: "bg-[var(--status-danger)]",
  warm: "bg-[var(--accent-warm)]",
  info: "bg-[var(--status-info)]",
};

export function Badge({
  tone = "neutral",
  dot = false,
  pulse: _pulse = false,
  className,
  children,
  ...props
}: BadgeProps) {
  void _pulse;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border px-2.5 py-0.5 text-xs font-semibold leading-5",
        TONE_STYLES[tone],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn("h-2 w-2 shrink-0 rounded-full", DOT_STYLES[tone])}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
