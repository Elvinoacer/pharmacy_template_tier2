"use client";

import type { ReactNode } from "react";
import { cn } from "@/app/lib/cn";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string> {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  name?: string;
  fullWidth?: boolean;
  size?: "sm" | "md";
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  name,
  fullWidth = false,
  size = "md",
  className,
}: SegmentedControlProps<T>) {
  const handleKeyDown = (index: number, key: string) => {
    const enabledIndices = options
      .map((opt, idx) => (opt.disabled ? -1 : idx))
      .filter((idx) => idx !== -1);
    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(index);
    if (key === "ArrowRight" || key === "ArrowDown") {
      const next = enabledIndices[(currentPos + 1) % enabledIndices.length];
      onChange(options[next].value);
    } else if (key === "ArrowLeft" || key === "ArrowUp") {
      const prev =
        enabledIndices[(currentPos - 1 + enabledIndices.length) % enabledIndices.length];
      onChange(options[prev].value);
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        "afyvia-scroll-x inline-flex max-w-full items-center gap-1 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-1 shadow-[var(--specular-top)]",
        fullWidth && "w-full",
        className,
      )}
    >
      {name && <input type="hidden" name={name} value={value} />}
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={option.disabled}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => {
              if (
                e.key === "ArrowRight" ||
                e.key === "ArrowLeft" ||
                e.key === "ArrowDown" ||
                e.key === "ArrowUp"
              ) {
                e.preventDefault();
                handleKeyDown(index, e.key);
              }
            }}
            className={cn(
              "afyvia-focus-ring afyvia-tactile inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[calc(var(--radius-md)-4px)] font-semibold cursor-pointer",
              "disabled:cursor-not-allowed disabled:opacity-45",
              size === "sm"
                ? "min-h-11 sm:min-h-9 px-3 text-xs"
                : "min-h-12 sm:min-h-10 px-3.5 text-sm",
              fullWidth && "flex-1",
              selected
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--elev-1)] border border-[var(--border-subtle)] dark:border-[var(--border-strong)]"
                : "border border-transparent text-[var(--text-secondary)] [@media(hover:hover)]:hover:text-[var(--text-primary)]",
            )}
          >
            {option.icon && (
              <span className="inline-flex shrink-0" aria-hidden="true">
                {option.icon}
              </span>
            )}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
