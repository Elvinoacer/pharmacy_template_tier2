"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  FileUp,
  HeartPulse,
  Search,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import styles from "./LandingEditorial.module.css";

const QUICK_INTENTS = [
  { label: "Upload Rx", href: "/prescription", icon: FileUp },
  { label: "Check symptoms", href: "/how-do-you-feel", icon: Stethoscope },
  { label: "Paracetamol", href: "/medicines?q=Paracetamol", icon: Sparkles },
  { label: "Blood pressure", href: "/medicines?q=Blood%20pressure", icon: HeartPulse },
] as const;

/**
 * Unified editorial search capsule for the homepage hero.
 * Supports pressing `/` from anywhere on the page to jump straight to search,
 * offers a 1-tap photo-scan shortcut to `/medicines?photo=1`, and surfaces
 * quick-intent shortcuts right underneath to cut first-visit friction.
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
    <div className="space-y-3">
      <form
        action="/medicines"
        method="GET"
        role="search"
        aria-label="Search medicines and care"
        className={`${styles.searchShell} group relative flex items-center gap-2 rounded-[var(--radius-xl)] py-2 pl-3.5 pr-2 sm:p-2`}
      >
        <span
          className="ml-1.5 hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)] transition-colors duration-200 group-focus-within:bg-[var(--brand-primary)] group-focus-within:text-[var(--brand-on-primary)] sm:flex"
          aria-hidden="true"
        >
          <Search className="h-5 w-5" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1 py-0.5">
          <label
            htmlFor="care-medicine"
            className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-tertiary)]"
          >
            Find medicines or care
          </label>
          <input
            ref={inputRef}
            id="care-medicine"
            name="q"
            type="search"
            autoComplete="off"
            placeholder="Search medicines..."
            className="afyvia-field-control mt-0.5 w-full border-0 bg-transparent p-0 text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
          />
        </div>

        <kbd
          aria-hidden="true"
          title="Press / to search"
          className="clinical-num hidden h-7 min-w-7 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-1.5 text-xs font-semibold text-[var(--text-tertiary)] lg:inline-flex"
        >
          /
        </kbd>

        <Link
          href="/medicines?photo=1"
          aria-label="Scan medicine photo"
          title="Scan medicine photo"
          className="afyvia-focus-ring afyvia-tactile inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)]"
        >
          <Camera className="h-4 w-4" aria-hidden="true" />
        </Link>

        <button
          type="submit"
          aria-label="Search medicines"
          className="afyvia-focus-ring afyvia-tactile inline-flex h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] hover:bg-[var(--brand-primary-hover)] sm:px-5"
        >
          <span className="hidden sm:inline">Search</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      {/* One-tap quick intents: crisp 2x2 grid on mobile, inline row on sm+ */}
      <div className="space-y-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2 sm:space-y-0" aria-label="Quick care shortcuts">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-tertiary)] sm:inline">
          Quick start
        </span>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          {QUICK_INTENTS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 items-center justify-start gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 px-3 py-2 text-xs font-medium text-[var(--text-secondary)] shadow-[var(--elev-1)] backdrop-blur-sm hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)] sm:min-h-0 sm:justify-center sm:gap-1.5 sm:rounded-full sm:py-1.5"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
