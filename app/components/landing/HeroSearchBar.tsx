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
 * Compact tactile search capsule for `/`.
 * Single-row inline capsule on mobile (16px input, 40x40 camera icon, inline
 * submit pill) paired with a single-row scrollable quick-intent strip.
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
    <div className="min-w-0 space-y-2.5 sm:space-y-3">
      <form
        action="/medicines"
        method="GET"
        role="search"
        aria-label="Search medicines and conditions"
        className={`${styles.searchShell} group flex min-w-0 items-center gap-1.5 rounded-full p-1.5 pl-3 sm:gap-2 sm:p-2 sm:pl-3.5`}
      >
        <Search
          className="h-4 w-4 shrink-0 text-[var(--brand-primary)] transition-colors duration-150 group-focus-within:text-[var(--brand-primary-hover)] sm:h-[18px] sm:w-[18px]"
          aria-hidden="true"
        />

        <div className="min-w-0 flex-1">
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
            placeholder="Search meds"
            className="afyvia-field-control block h-10 min-h-10 w-full min-w-0 border-0 bg-transparent p-0 text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none sm:h-11 sm:min-h-11"
          />
        </div>

        <Link
          href="/medicines?photo=1"
          aria-label="Scan a medicine pack"
          title="Scan a medicine pack"
          className="afyvia-focus-ring afyvia-tactile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)] sm:h-11 sm:w-11"
        >
          <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>

        <button
          type="submit"
          aria-label="Search medicines"
          className="afyvia-focus-ring afyvia-tactile inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--brand-primary)] px-3.5 text-[13px] font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] transition-colors hover:bg-[var(--brand-primary-hover)] sm:h-11 sm:px-5 sm:text-sm"
        >
          <span>Search</span>
          <ArrowRight className="hidden h-4 w-4 shrink-0 sm:inline" aria-hidden="true" />
        </button>
      </form>

      <div
        data-lenis-prevent-horizontal
        className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Quick care links"
      >
        {QUICK_INTENTS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="afyvia-focus-ring afyvia-tactile inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)] sm:min-h-9 sm:px-3.5"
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
