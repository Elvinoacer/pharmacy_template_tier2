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
  { label: "Upload prescription", href: "/prescription", icon: FileUp },
  { label: "Request a refill", href: "/refill", icon: RotateCw },
  { label: "Paracetamol", href: "/medicines?q=Paracetamol", icon: Pill },
  { label: "Blood pressure", href: "/medicines?q=Blood%20pressure", icon: HeartPulse },
] as const;

/**
 * Responsive homepage search (320px–1440px).
 * Mobile stacks the 16px input above full-width 48px Scan & Search controls;
 * wider screens keep a single crisp capsule row with --border-control contrast.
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
    <div className="min-w-0 space-y-3">
      <form
        action="/medicines"
        method="GET"
        role="search"
        aria-label="Search medicines and conditions"
        className={`${styles.searchShell} group grid min-w-0 grid-cols-1 gap-3 rounded-[var(--radius-xl)] p-3 sm:flex sm:items-center sm:gap-2 sm:p-2`}
      >
        <div className="flex min-w-0 items-center gap-3 sm:flex-1">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)] transition-colors duration-150 group-focus-within:bg-[var(--brand-primary)] group-focus-within:text-[var(--brand-on-primary)] sm:ml-1 sm:h-11 sm:w-11"
            aria-hidden="true"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </span>

          <div className="min-w-0 flex-1 py-0.5">
            <label
              htmlFor="care-medicine"
              className="block text-xs font-semibold text-[var(--text-tertiary)]"
            >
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
              className="afyvia-field-control mt-0.5 block min-h-7 w-full min-w-0 border-0 bg-transparent p-0 text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center">
          <Link
            href="/medicines?photo=1"
            aria-label="Scan a medicine pack"
            title="Scan a medicine pack"
            className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full min-w-0 items-center justify-center gap-2 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)] sm:h-12 sm:w-12 sm:px-0"
          >
            <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">Scan pack</span>
          </Link>

          <button
            type="submit"
            aria-label="Search medicines"
            className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full min-w-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] transition-colors hover:bg-[var(--brand-primary-hover)] sm:w-auto sm:px-5"
          >
            <span>Search</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </form>

      <div
        className="space-y-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2 sm:space-y-0"
        aria-label="Quick care links"
      >
        <span className="block text-xs font-semibold text-[var(--text-tertiary)] sm:inline">
          Popular:
        </span>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          {QUICK_INTENTS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-11 min-w-0 items-center justify-start gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-left text-xs font-medium leading-tight text-[var(--text-secondary)] shadow-[var(--elev-1)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)] sm:min-h-9 sm:justify-center sm:gap-1.5 sm:rounded-full sm:py-1.5"
              >
                <Icon
                  className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]"
                  aria-hidden="true"
                />
                <span className="min-w-0 whitespace-normal">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
