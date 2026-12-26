"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Store } from "lucide-react";
import { slugifyPharmacyName } from "@/app/lib/slug";

type Props = {
  /** Surface context: defaults to dark for the Midnight Vault hero band. */
  variant?: "dark" | "light";
  /** Optional id suffix when rendered more than once on the same page. */
  idPrefix?: string;
};

/**
 * Inline quick-start bridge from `/for-pharmacies` straight into `/onboard?name=...`.
 * Previews the pharmacy's public storefront slug live via `slugifyPharmacyName`
 * so owners see their future link before creating an account.
 */
export default function PharmacyQuickStart({
  variant = "dark",
  idPrefix = "pharmacy-quick-start",
}: Props) {
  const router = useRouter();
  const inputId = useId();
  const previewId = `${idPrefix}-slug-preview`;
  const [name, setName] = useState("");

  const trimmed = name.trim();
  const slug = trimmed ? slugifyPharmacyName(trimmed) : "";
  const previewSlug = slug || "your-pharmacy";
  const targetHref = trimmed
    ? `/onboard?name=${encodeURIComponent(trimmed)}`
    : "/onboard";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push(targetHref);
  };

  const isDark = variant === "dark";

  return (
    <form
      action="/onboard"
      method="GET"
      onSubmit={handleSubmit}
      className={`rounded-2xl border p-3 sm:p-3.5 ${
        isDark
          ? "border-white/15 bg-white/[0.06] text-[#f1f5f9]"
          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--elev-1)]"
      }`}
    >
      <label htmlFor={inputId} className="sr-only">
        Enter your pharmacy name
      </label>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div
          className={`flex min-w-0 flex-1 items-center gap-2 rounded-xl border px-3 transition-colors ${
            isDark
              ? "border-white/20 bg-[#0b1524]/70 focus-within:border-[#96c6fc] focus-within:ring-2 focus-within:ring-[#96c6fc]"
              : "border-[var(--border-control)] bg-[var(--bg-surface)] focus-within:border-[var(--brand-primary)] focus-within:ring-2 focus-within:ring-[var(--border-focus)]"
          }`}
        >
          <Store
            className={`h-4 w-4 shrink-0 ${
              isDark ? "text-[#96c6fc]" : "text-[var(--brand-primary)]"
            }`}
            aria-hidden="true"
          />
          <input
            id={inputId}
            name="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter your pharmacy name"
            autoComplete="organization"
            maxLength={80}
            aria-describedby={previewId}
            style={{ outline: "none" }}
            className={`block min-h-10 w-full min-w-0 border-0 bg-transparent p-0 text-base font-medium focus:outline-none focus-visible:outline-none sm:min-h-11 ${
              isDark
                ? "text-[#f1f5f9] placeholder:text-[#94a3b8]"
                : "text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
            }`}
          />
        </div>

        <button
          type="submit"
          className={`afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold transition-colors sm:min-h-11 sm:w-auto ${
            isDark
              ? "bg-[#96c6fc] text-[#0b1524] hover:bg-[#b8d9fd]"
              : "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
          }`}
        >
          <span>Start application</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>

      <p
        id={previewId}
        aria-live="polite"
        className={`mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 px-0.5 text-xs ${
          isDark ? "text-[#c8d2de]" : "text-[var(--text-secondary)]"
        }`}
      >
        <span className="font-medium">Your storefront link:</span>
        <span
          className={`break-all font-mono text-[11px] sm:text-xs ${
            slug
              ? isDark
                ? "font-semibold text-[#96c6fc]"
                : "font-semibold text-[var(--brand-primary)]"
              : isDark
                ? "text-[#94a3b8]"
                : "text-[var(--text-tertiary)]"
          }`}
        >
          afyvia.gtss.software/p/{previewSlug}
        </span>
        <span className={isDark ? "text-[#94a3b8]" : "text-[var(--text-tertiary)]"}>
          · About 4 min to submit
        </span>
      </p>
    </form>
  );
}
