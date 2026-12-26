"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  MapPin,
  PackageSearch,
  Search,
  Sparkles,
  Truck,
  X,
} from "lucide-react";

type Result = {
  name: string;
  slug: string;
  city: string | null;
  county: string | null;
  medicineMatch: boolean;
  medicineMatches: number;
  delivery: boolean;
  stockCount: number;
};

const SUGGESTIONS = [
  "Panadol near Westlands",
  "Delivery in Nairobi",
  "Pharmacy with visible stock",
];

export default function DirectoryAssistant() {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [source, setSource] = useState<"ai" | "directory">("directory");
  const [loading, setLoading] = useState(false);

  async function ask(raw = query) {
    const value = raw.trim();
    if (value.length < 2 || loading) return;

    setQuery(value);
    setLoading(true);
    setAnswer("");
    setErrorMessage("");
    setResults([]);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch("/api/directory-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: value }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          typeof data.message === "string" ? data.message : "I couldn't search the directory right now.",
        );
      }
      setAnswer(data.answer || "I found some public pharmacy matches.");
      setResults(Array.isArray(data.results) ? data.results : []);
      setSource(data.source === "ai" ? "ai" : "directory");
    } catch (error) {
      setErrorMessage(
        error instanceof DOMException && error.name === "AbortError"
          ? "The search took too long. Please try again or use the directory filters."
          : error instanceof Error
            ? error.message
            : "I couldn't search the directory right now.",
      );
      setResults([]);
    } finally {
      window.clearTimeout(timeout);
      setLoading(false);
    }
  }

  return (
    <section
      aria-busy={loading}
      className="relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-[var(--text-primary)] shadow-[var(--elev-1)] sm:p-5"
    >
      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--brand-primary)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> Directory assistant
            </p>
            <h2 className="mt-1 text-lg font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-xl">Ask Afyvia</h2>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-bold text-[var(--brand-primary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-success)]" aria-hidden /> Live listings
          </span>
        </div>

        <p className="mt-2 max-w-2xl text-xs leading-5 text-[var(--text-secondary)] sm:text-sm">
          Describe what you need naturally. Afyvia checks public listings, visible stock and service signals.
        </p>
      </div>

      <form
        className="relative mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          void ask();
        }}
      >
        <label htmlFor="afyvia-directory-query" className="sr-only">
          Ask Afyvia about pharmacies
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]" aria-hidden />
          <input
            id="afyvia-directory-query"
            type="search"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Panadol near Westlands"
            autoComplete="off"
            className="block min-h-12 w-full appearance-none rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] py-3 pl-10 pr-12 text-base text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-soft)] md:text-sm"
          />
          {query && !loading && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setAnswer("");
                setErrorMessage("");
                setResults([]);
              }}
              aria-label="Clear Afyvia search"
              className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-secondary)] transition hover:bg-[var(--brand-soft)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || query.trim().length < 2}
          className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-4 text-sm font-bold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] disabled:cursor-not-allowed disabled:border disabled:border-[var(--border-subtle)] disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)] md:min-h-11"
        >
          <Sparkles className="h-4 w-4" aria-hidden />
          {loading ? "Checking the network…" : "Ask Afyvia"}
        </button>
      </form>

      {!answer && !loading && (
        <div className="relative mt-4">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-secondary)]">Try asking</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => void ask(suggestion)}
                className="min-h-11 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-left text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)]"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div className="relative mt-4 rounded-2xl border border-[var(--border-control)] bg-[var(--bg-surface-subtle)] p-3" aria-live="polite">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--foreground)]">
            <span className="h-2 w-2  rounded-full bg-[var(--status-success)]" aria-hidden />
            Looking across public listings
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-[var(--brand-soft)]">
            <div className="h-full w-2/3  rounded-full bg-[var(--brand-primary)]" />
          </div>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="relative mt-4 flex items-start gap-2.5 rounded-2xl border border-[var(--line-2)] bg-[var(--brand-soft)] p-3.5 text-[var(--brand-primary)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.12em]">Search unavailable</p>
            <p className="mt-1 text-xs leading-5 sm:text-sm">{errorMessage}</p>
          </div>
        </div>
      )}

      {answer && (
        <div
          aria-live="polite"
          className="relative mt-4 rounded-2xl border border-[var(--border-control)] bg-[var(--bg-surface-subtle)] p-3.5"
        >
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--brand-primary)]">
            {source === "ai" ? "Afyvia summary" : "Live directory result"}
          </p>
          <p className="mt-1.5 text-xs leading-5 text-[var(--foreground)] sm:text-sm">{answer}</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="relative mt-3 space-y-2" role="list" aria-label="Afyvia pharmacy matches">
          {results.slice(0, 6).map((result) => (
            <Link
              key={result.slug}
              href={`/pharmacies/${result.slug}`}
              role="listitem"
              className="group flex min-w-0 items-center gap-3 rounded-2xl border border-[var(--border-control)] bg-[var(--bg-surface-subtle)] p-3 transition hover:-translate-y-0.5 hover:border-[var(--brand)] hover:bg-[var(--bg-surface-subtle)] hover:shadow-sm"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                <MapPin className="h-4 w-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-[var(--foreground)] sm:text-sm">
                  {result.name}
                </span>
                <span className="mt-0.5 block truncate text-xs text-[var(--text-secondary)]">
                  {[result.city, result.county].filter(Boolean).join(", ") || "Kenya"}
                </span>
                <span className="mt-1 flex flex-wrap gap-1.5">
                  {result.medicineMatch && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-[8px] font-bold text-[var(--brand-primary)]">
                      <PackageSearch className="h-2.5 w-2.5" aria-hidden /> {result.medicineMatches} stock match{result.medicineMatches === 1 ? "" : "es"}
                    </span>
                  )}
                  {result.delivery && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-[8px] font-bold text-[var(--brand-primary)]">
                      <Truck className="h-2.5 w-2.5" aria-hidden /> Delivery
                    </span>
                  )}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition group-hover:translate-x-0.5 group-hover:text-[var(--brand-primary)]" aria-hidden />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
