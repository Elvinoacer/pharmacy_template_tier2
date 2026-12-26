"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  FileUp,
  HeartPulse,
  Pill,
  RotateCw,
  Search,
} from "lucide-react";
import styles from "./LandingEditorial.module.css";

const QUICK_INTENTS = [
  { label: "Upload Rx", href: "/prescription", icon: FileUp },
  { label: "Refill", href: "/refill", icon: RotateCw },
  { label: "Panadol", href: "/medicines?q=Panadol", icon: Pill },
  { label: "Blood pressure", href: "/medicines?q=Blood%20pressure", icon: HeartPulse },
] as const;

/**
 * Elevated tactile search capsule for `/`.
 * Preserves 16px mobile input font size, 48px touch targets, `/` shortcut,
 * and crisp --border-control contrast across light & dark themes.
 */
export default function HeroSearchBar() {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }
      event.preventDefault();
      inputRef.current?.focus();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-w-0 space-y-3.5">
      <form
        action="/medicines"
        method="GET"
        role="search"
        aria-label="Search medicines and conditions"
        className={`${styles.searchShell} group grid min-w-0 grid-cols-1 gap-3 rounded-[var(--radius-xl)] p-2.5 sm:flex sm:items-center sm:gap-2 sm:p-2`}
      >
        <div className="flex min-w-0 items-center gap-3 sm:flex-1">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)] transition-colors duration-150 group-focus-within:bg-[var(--brand-primary)] group-focus-within:text-[var(--brand-on-primary)] sm:ml-1 sm:h-11 sm:w-11"
            aria-hidden="true"
          >
            <Search className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
          </span>

          <div className="min-w-0 flex-1 py-0.5">
            <label htmlFor="care-medicine" className="sr-only">
              Search medicines or conditions
            </label>
            <input
              ref={inputRef}
              id="care-medicine"
              name="q"
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              placeholder="e.g. Panadol or fever"
              className="afyvia-field-control block min-h-12 w-full min-w-0 border-0 bg-transparent p-0 text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none sm:min-h-11"
            />
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center">
          <Link
            href="/medicines?photo=1"
            aria-label="Scan a medicine pack"
            title="Scan a medicine pack"
            className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full min-w-0 items-center justify-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)] sm:h-11 sm:min-h-11 sm:w-11 sm:px-0"
          >
            <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">Scan pack</span>
          </Link>

          <button
            type="submit"
            aria-label="Search medicines"
            className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full min-w-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-5 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] transition-colors hover:bg-[var(--brand-primary-hover)] sm:min-h-11 sm:w-auto sm:px-5"
          >
            <span>Search</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </form>

      <div
        className="flex flex-wrap items-center gap-2"
        aria-label="Quick care links"
      >
        {QUICK_INTENTS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)] sm:min-h-9"
            >
              <Icon
                className="h-3.5 w-3.5 shrink-0 text-[var(--accent-warm-icon)]"
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
