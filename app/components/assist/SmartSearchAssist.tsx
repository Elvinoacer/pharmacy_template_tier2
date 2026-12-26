"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowRight, MapPin, Search, Sparkles } from "lucide-react";
import {
  POPULAR_INTENT_IDS,
  getAssistIntent,
  type AssistIntent,
} from "@/app/lib/assist-catalog";
import AssistResultCards, {
  AssistSkeleton,
  isAssistPayload,
  type AssistPayload,
} from "./AssistResultCards";

/**
 * Smart search assist for the landing page.
 *
 * UX contract (non-disruptive by design):
 *  - The search bar keeps working exactly as before: Enter still runs the
 *    normal pharmacy-directory search.
 *  - While typing, the AI quietly reads the query and SHOWS what the user
 *    probably needs as tappable action cards — no chat, no page takeover.
 *  - Focus with an empty box reveals the most common needs as one-tap cards.
 *  - Escape or clicking outside dismisses instantly. Nothing auto-navigates.
 */

const MIN_QUERY = 3;
const DEBOUNCE_MS = 550;

const POPULAR_INTENTS: AssistIntent[] = POPULAR_INTENT_IDS.map(
  (id) => getAssistIntent(id)!,
).filter(Boolean);

export default function SmartSearchAssist({
  variant = "hero",
  placeholder = "Search for a pharmacy or service…",
  initialQuery = "",
  ariaLabel = "Search pharmacies",
}: {
  variant?: "hero" | "network";
  placeholder?: string;
  initialQuery?: string;
  ariaLabel?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<AssistPayload | null>(null);
  const [failed, setFailed] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const cacheRef = useRef<Map<string, AssistPayload>>(new Map());
  const debounceRef = useRef<number | null>(null);
  const requestIdRef = useRef(0);

  const panelId = useId();
  const trimmed = query.trim();

  const runAssist = useCallback(async (text: string) => {
    const q = text.trim();
    if (q.length < MIN_QUERY) return;

    const cached = cacheRef.current.get(q.toLowerCase());
    if (cached) {
      setResult(cached);
      setPending(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const requestId = ++requestIdRef.current;
    setPending(true);
    setFailed(false);

    try {
      const res = await fetch("/api/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`assist failed: ${res.status}`);
      const data: unknown = await res.json();
      if (!isAssistPayload(data)) throw new Error("assist returned unexpected payload");
      if (requestId !== requestIdRef.current) return; // stale response
      cacheRef.current.set(q.toLowerCase(), data);
      setResult(data);
      setFailed(false);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      if (requestId !== requestIdRef.current) return;
      setFailed(true);
      setResult(null);
    } finally {
      if (requestId === requestIdRef.current) setPending(false);
    }
  }, []);

  // Debounced assist while typing — no state writes in the effect body;
  // pending/visibility is derived below instead.
  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    if (!open || trimmed.length < MIN_QUERY) return;
    debounceRef.current = window.setTimeout(() => void runAssist(trimmed), DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [trimmed, open, runAssist]);

  // Keyboard: Escape closes (form submit on Enter stays native)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Close when focus/pointer leaves the whole search + panel island
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const showPopular = open && trimmed.length < MIN_QUERY;
  const showAssist = open && trimmed.length >= MIN_QUERY;
  const loading = pending && showAssist;

  const formClassName =
    variant === "hero"
      ? "travel-lab-hero-cta relative z-20 flex w-full max-w-lg items-center rounded-full border border-[var(--border-control,var(--border-strong))] bg-[var(--bg-surface)] p-1.5 shadow-[var(--elev-2)] transition-colors focus-within:border-[var(--brand-primary)] focus-within:ring-2 focus-within:ring-[color-mix(in_srgb,var(--brand-primary)_20%,transparent)]"
      : "flex w-full max-w-md items-center rounded-full border border-[var(--border-control,var(--border-strong))] bg-[var(--bg-surface)] p-1.5 shadow-[var(--elev-1)] transition-colors focus-within:border-[var(--brand-primary)] focus-within:ring-2 focus-within:ring-[color-mix(in_srgb,var(--brand-primary)_20%,transparent)]";

  const inputClassName =
    "min-h-11 w-full bg-transparent pl-2.5 pr-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none";

  const popularCards = useMemo(
    () =>
      POPULAR_INTENTS.map((intent) => {
        const Icon = intent.icon;
        const primary = intent.actions[0];
        return (
          <Link
            key={intent.id}
            href={primary?.href ?? "/pharmacies"}
            className="flex min-h-12 items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-[var(--brand-primary)]">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-[var(--text-primary)]">{intent.label}</span>
              <span className="mt-0.5 block truncate text-xs text-[var(--text-secondary)]">
                {intent.blurb}
              </span>
            </span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[var(--brand-primary)]"
              aria-hidden="true"
            />
          </Link>
        );
      }),
    [],
  );

  return (
    <div
      ref={wrapperRef}
      className={`relative mt-6 w-full ${variant === "hero" ? "max-w-lg" : "max-w-md"}`}
    >
      <form action="/pharmacies" method="GET" className={formClassName}>
        <div className="flex min-w-0 flex-1 items-center pl-3">
          <MapPin className="h-5 w-5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            name="q"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder={placeholder}
            aria-label={ariaLabel}
            aria-expanded={open}
            aria-controls={panelId}
            role="combobox"
            aria-autocomplete="list"
            autoComplete="off"
            className={inputClassName}
          />
        </div>
        <button
          type="submit"
          aria-label={ariaLabel}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-[var(--brand-on-primary)] transition-colors hover:bg-[var(--brand-primary-hover)] active:scale-95"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      {/* Quick-assist dropdown — solid opaque surface */}
      <div
        id={panelId}
        role="listbox"
        aria-label="Quick assist suggestions"
        className={`assist-panel absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-4 shadow-[var(--elev-3)] transition-[opacity,transform] duration-150 ${
          open ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"
        }`}
        style={{ visibility: open ? "visible" : "hidden" }}
      >
        {showPopular && (
          <div className="assist-enter">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
              Quick actions
            </p>
            <div className="mt-3 grid gap-2">{popularCards}</div>
            <p className="mt-3 text-xs text-[var(--text-tertiary)]">
              Keep typing for smart matches, or press Enter to search the pharmacy directory.
            </p>
          </div>
        )}

        {showAssist && (
          <div>
            {loading && <AssistSkeleton theme="adaptive" />}
            {!loading && result && (
              <AssistResultCards
                result={result}
                theme="adaptive"
                onFollowup={(q) => {
                  setQuery(q);
                  void runAssist(q);
                }}
              />
            )}
            {!loading && !result && !failed && (
              <p className="text-xs text-[var(--text-secondary)]">
                Press{" "}
                <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-1.5 py-0.5 text-[var(--text-primary)]">
                  Enter
                </kbd>{" "}
                to search the directory for “{trimmed}”.
              </p>
            )}
            {!loading && failed && (
              <p className="text-xs text-[var(--text-secondary)]">
                Quick assist is unavailable right now — press Enter to search the directory for “{trimmed}”.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
