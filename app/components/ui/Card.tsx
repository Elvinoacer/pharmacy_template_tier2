import type { HTMLAttributes } from "react";
import { cn } from "@/app/lib/cn";
import { INTERACTIVE_CARD_CLASS } from "@/app/lib/motion";

export type CardVariant = "default" | "subtle" | "elevated" | "interactive";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padded?: boolean;
}

const VARIANT_STYLES: Record<CardVariant, string> = {
  default:
    "bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--elev-1)]",
  subtle:
    "bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]",
  elevated:
    "bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] shadow-[var(--elev-2)]",
  interactive: cn(
    "bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--elev-1)]",
    INTERACTIVE_CARD_CLASS,
  ),
};

export function Card({
  variant = "default",
  padded = true,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] text-[var(--text-primary)]",
        VARIANT_STYLES[variant],
        padded && "p-5",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex flex-col gap-1 pb-4", className)}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "text-base font-semibold tracking-tight text-[var(--text-primary)]",
        className,
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-sm text-[var(--text-secondary)]", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4",
        className,
      )}
      {...props}
    />
  );
}
