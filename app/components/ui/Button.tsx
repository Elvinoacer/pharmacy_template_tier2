"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/app/lib/cn";
import { TACTILE_PRESS_CLASS } from "@/app/lib/motion";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] border border-transparent shadow-[var(--elev-1)] [@media(hover:hover)]:hover:bg-[var(--brand-primary-hover)] [@media(hover:hover)]:hover:shadow-[var(--elev-2)]",
  secondary:
    "bg-[var(--brand-soft)] text-[var(--brand-primary)] border border-[color-mix(in_srgb,var(--brand-primary)_14%,transparent)] [@media(hover:hover)]:hover:bg-[var(--brand-soft-strong)]",
  outline:
    "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-control)] shadow-[var(--elev-0)] [@media(hover:hover)]:hover:bg-[var(--bg-surface-subtle)] [@media(hover:hover)]:hover:border-[var(--border-strong)]",
  ghost:
    "bg-transparent text-[var(--text-secondary)] border border-transparent [@media(hover:hover)]:hover:bg-[var(--bg-surface-subtle)] [@media(hover:hover)]:hover:text-[var(--text-primary)]",
  danger:
    "bg-[var(--status-danger-solid)] text-white border border-transparent shadow-[var(--elev-1)] [@media(hover:hover)]:hover:opacity-92",
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: "min-h-11 sm:min-h-9 px-3.5 text-xs gap-1.5 rounded-[var(--radius-sm)] tracking-[-0.005em]",
  md: "min-h-12 sm:min-h-10 px-4 text-sm gap-2 rounded-[var(--radius-md)] tracking-[-0.008em]",
  lg: "min-h-12 px-6 text-sm sm:text-base gap-2.5 rounded-[var(--radius-md)] tracking-[-0.01em]",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "afyvia-focus-ring inline-flex items-center justify-center font-semibold select-none whitespace-nowrap",
        "disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
        TACTILE_PRESS_CLASS,
        VARIANT_STYLES[variant],
        SIZE_STYLES[size],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
      )}
      {children}
      {!loading && rightIcon && (
        <span className="inline-flex shrink-0">{rightIcon}</span>
      )}
    </button>
  );
}
