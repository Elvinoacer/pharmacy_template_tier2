"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Camera, Search } from "lucide-react";

/**
 * Unified pill search bar for the homepage hero.
 * Supports pressing `/` from anywhere on the page to jump straight to search
 * and offers a 1-tap photo-scan shortcut to `/medicines?photo=1`.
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
    <form
      action="/medicines"
      method="GET"
      role="search"
      aria-label="Search medicines and care"
      className="group relative flex items-center gap-2 rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 shadow-[var(--elev-2)] transition-[border-color,box-shadow] duration-200 focus-within:border-[var(--brand-primary)] focus-within:shadow-[var(--elev-3)]"
    >
      <span
        className="ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)]"
        aria-hidden="true"
      >
        <Search className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1 py-0.5">
        <label
          htmlFor="care-medicine"
          className="block text-xs font-semibold tracking-wide text-[var(--text-tertiary)]"
        >
          What can we help you find?
        </label>
        <input
          ref={inputRef}
          id="care-medicine"
          name="q"
          type="search"
          autoComplete="off"
          placeholder="Medicine name, brand, generic, or symptom"
          className="afyvia-field-control w-full border-0 bg-transparent p-0 text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none sm:text-base"
        />
      </div>

      <kbd
        aria-hidden="true"
        className="clinical-num hidden h-7 min-w-7 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-1.5 text-xs font-semibold text-[var(--text-tertiary)] lg:inline-flex"
      >
        /
      </kbd>

      <Link
        href="/medicines?photo=1"
        aria-label="Scan medicine photo"
        title="Scan medicine photo"
        className="afyvia-focus-ring afyvia-tactile inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
      >
        <Camera className="h-4 w-4" aria-hidden="true" />
      </Link>

      <button
        type="submit"
        aria-label="Search medicines"
        className="afyvia-focus-ring afyvia-tactile inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] hover:bg-[var(--brand-primary-hover)] cursor-pointer sm:px-5"
      >
        <span className="hidden sm:inline">Search</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
}
