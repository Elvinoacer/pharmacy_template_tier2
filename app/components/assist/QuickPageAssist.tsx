"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowRight, Bot, Loader2, MapPin, Search, X } from "lucide-react";
import { useTenantSlug } from "@/app/components/TenantLink";
import styles from "./QuickPageAssist.module.css";

type LiveMedicine = {
  slug: string;
  name: string;
  genericName: string;
  brandName: string | null;
  strength: string | null;
  priceKes: string;
  availability: "in_stock" | "low_stock" | "out_of_stock";
  pharmacies: Array<{ slug: string; name: string; location: string; href: string }>;
};

type LivePharmacy = {
  slug: string;
  name: string;
  location: string;
  href: string;
  delivery: boolean;
  stocksQuery: boolean;
};

type AssistAction = { label: string; href: string; description: string };

type AssistResult = {
  source: "ai" | "rules";
  intent: { id: string; label: string; blurb: string };
  message: string;
  actions: AssistAction[];
  followups: string[];
  live: { medicines: LiveMedicine[]; pharmacies: LivePharmacy[] };
};

function isAssistResult(value: unknown): value is AssistResult {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  const live = data.live;
  return (
    typeof data.message === "string" &&
    Array.isArray(data.actions) &&
    typeof live === "object" &&
    live !== null &&
    Array.isArray((live as Record<string, unknown>).medicines) &&
    Array.isArray((live as Record<string, unknown>).pharmacies)
  );
}

function availabilityLabel(value: LiveMedicine["availability"]) {
  return value === "in_stock" ? "In stock" : value === "low_stock" ? "Low stock" : "Check availability";
}

export default function QuickPageAssist() {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";
  const slug = useTenantSlug();
  const base = slug ? `/p/${slug}` : "";
  const titleId = useId();
  const descriptionId = useId();
  const inputId = useId();

  const [open, setOpen] = useState(false);
  const [footerNear, setFooterNear] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AssistResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // On "/", keep the floating pill tucked away over the hero visual until scrolled past the fold.
  useEffect(() => {
    if (!isHome) return;
    let rafId: number | null = null;
    const syncHeroVisibility = () => {
      rafId = null;
      const threshold = window.matchMedia("(max-width: 767px)").matches ? 320 : 380;
      setPastHero(window.scrollY >= threshold);
    };
    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncHeroVisibility);
    };
    syncHeroVisibility();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [isHome]);

  // Hide the FAB when the footer is visible so it never overlaps footer links or emergency numbers.
  useEffect(() => {
    const footer = document.getElementById("site-footer");
    if (!footer || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setFooterNear(Boolean(entry?.isIntersecting)),
      { rootMargin: "0px 0px 48px 0px", threshold: 0 },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const close = useCallback(() => {
    abortRef.current?.abort();
    setLoading(false);
    setOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  }, []);

  const openPanel = useCallback((seed = "") => {
    window.dispatchEvent(new CustomEvent("afyvia:close-nav"));
    setQuery(seed);
    setResult(null);
    setError(null);
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousActive = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => {
      // Avoid opening the mobile keyboard before someone chooses to type.
      (window.matchMedia("(max-width: 639px)").matches ? closeButtonRef.current : inputRef.current)?.focus();
    }, 60);

    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousActive?.focus?.();
    };
  }, [close, open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    const onShortcut = (e: globalThis.KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable;
      if (e.key === "?" && !typing && !open) {
        e.preventDefault();
        openPanel();
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [open, openPanel]);

  const ask = useCallback(async (raw: string) => {
    const next = raw.trim().slice(0, 200);
    if (next.length < 2 || loading) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setQuery(next);
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch("/api/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: next, base }),
        signal: controller.signal,
      });
      const payload: unknown = await response.json();
      if (!response.ok || !isAssistResult(payload)) throw new Error("Assistant unavailable");
      if (abortRef.current === controller && !controller.signal.aborted) setResult(payload);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError("I couldn’t check the network right now. Try the pharmacy directory instead.");
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, [base, loading]);

  const hasMedicineResults = Boolean(result?.live.medicines.length);
  const hasPharmacyResults = Boolean(result?.live.pharmacies.length);
  const suggestions = ["Find a pharmacy", "Find a medicine", "Refill a prescription", "Check delivery"];
  const launcherHidden = (footerNear || (isHome && !pastHero)) && !open;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? close() : openPanel())}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-hidden={launcherHidden ? true : undefined}
        tabIndex={launcherHidden ? -1 : undefined}
        aria-label={open ? "Close Afyvia assistant" : "Open Afyvia assistant"}
        title={open ? "Close Afyvia assistant" : "Ask Afyvia"}
        data-state={open ? "open" : loading ? "thinking" : "idle"}
        data-hidden={launcherHidden ? "true" : "false"}
        className={styles.robotLauncher}
      >
        <span className={styles.launcherIcon} aria-hidden="true">
          <Bot size={18} strokeWidth={2} />
        </span>
        <span className={styles.launcherLabel}>Ask Afyvia</span>
      </button>

      {open &&
        createPortal(
          <div
            data-lenis-prevent
            className={`${styles.modalBackdrop} fixed inset-0 z-[150] flex items-end justify-center p-2 sm:items-center sm:p-6`}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            <section
              ref={dialogRef}
              data-lenis-prevent
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={descriptionId}
              className={`${styles.assistDialog} relative flex max-h-[88dvh] w-full max-w-[36rem] flex-col overflow-hidden sm:max-h-[78dvh]`}
              onMouseDown={(e) => e.stopPropagation()}
            >
              {/* Deliberately not a semantic <header>: avoids header-scoped CSS leaks. */}
              <div className={`${styles.dialogHeader} relative shrink-0 px-4 py-4 sm:px-6 sm:py-5`}>
                <div className="flex items-start justify-between gap-3 sm:gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className={`${styles.dialogAvatar} mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center sm:h-11 sm:w-11`}>
                      <Bot className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--accent-warm)]">
                        <span className="h-px w-4 bg-[var(--accent-warm)]/60" aria-hidden="true" />
                        Afyvia help
                      </p>
                      <h2
                        id={titleId}
                        className="mt-1 text-xl font-medium leading-tight tracking-[-0.022em] text-[var(--text-primary)] sm:text-2xl"
                      >
                        Find what you need faster.
                      </h2>
                    </div>
                  </div>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={close}
                    aria-label="Close page help"
                    className={`${styles.closeButton} flex h-11 w-11 shrink-0 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]`}
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div
                data-lenis-prevent
                className={`${styles.dialogBody} relative min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5`}
              >
                <p id={descriptionId} className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                  Type a medicine name, pharmacy, or care question. I will point you directly to live stock or the right page.
                </p>

                <form
                  className="mt-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void ask(query);
                  }}
                >
                  <label htmlFor={inputId} className="sr-only">
                    What do you need?
                  </label>
                  <div className={styles.searchForm}>
                    <div className="relative min-w-0">
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-primary)]"
                        aria-hidden="true"
                      />
                      <input
                        ref={inputRef}
                        id={inputId}
                        type="search"
                        value={query}
                        onChange={(e) => {
                          setQuery(e.target.value);
                          setResult(null);
                          setError(null);
                        }}
                        placeholder="Medicine or pharmacy…"
                        autoComplete="off"
                        className={`${styles.searchInput} min-h-12 w-full py-3 pl-10 pr-3 outline-none placeholder:text-[var(--text-tertiary)]`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading || query.trim().length < 2}
                      className={`${styles.searchButton} min-h-12 w-full px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 sm:w-auto sm:min-w-24`}
                    >
                      {loading ? "Searching…" : "Search"}
                    </button>
                  </div>
                </form>

                {!result && !loading && (
                  <div className="mt-4 grid grid-cols-1 gap-2 min-[340px]:grid-cols-2 sm:flex sm:flex-wrap">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => void ask(suggestion)}
                        className="min-h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-center text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] sm:rounded-full"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}

                {loading && (
                  <div className="mt-5 flex items-center gap-2 text-sm text-[var(--text-secondary)]" aria-live="polite">
                    <Loader2 className="h-4 w-4 animate-spin text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>Checking the Afyvia network…</span>
                  </div>
                )}

                {error && (
                  <div
                    className="mt-4 rounded-xl border border-[var(--status-warning,#8a4b08)] bg-[var(--status-warning-soft,#faf0e0)] px-3.5 py-3 text-sm text-[var(--text-primary)]"
                    role="alert"
                  >
                    {error}
                  </div>
                )}

                {!loading && result && (
                  <div className="mt-5 space-y-3" aria-live="polite">
                    <p className="text-sm leading-relaxed text-[var(--text-primary)]">{result.message}</p>

                    {hasMedicineResults && (
                      <div className="space-y-2.5">
                        {result.live.medicines.slice(0, 3).map((medicine) => (
                          <article
                            key={`${medicine.slug}-${medicine.strength ?? ""}`}
                            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-4"
                          >
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[var(--text-primary)]">{medicine.name}</p>
                                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                                  {[medicine.strength, medicine.brandName || medicine.genericName].filter(Boolean).join(" · ")}
                                </p>
                              </div>
                              <span className="w-fit shrink-0 rounded-full bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                                {availabilityLabel(medicine.availability)}
                              </span>
                            </div>
                            {medicine.pharmacies.length > 0 && (
                              <div className="mt-3 grid gap-2 sm:flex sm:flex-wrap">
                                {medicine.pharmacies.slice(0, 3).map((pharmacy) => (
                                  <Link
                                    key={pharmacy.slug}
                                    href={pharmacy.href}
                                    onClick={close}
                                    className="flex min-h-11 min-w-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] sm:inline-flex sm:w-auto sm:rounded-full"
                                  >
                                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                                    <span className="min-w-0 font-semibold">{pharmacy.name}</span>
                                    <span className="min-w-0 truncate text-[var(--text-secondary)]">· {pharmacy.location}</span>
                                  </Link>
                                ))}
                                {medicine.pharmacies.length > 3 && (
                                  <span className="inline-flex items-center px-1 text-xs text-[var(--text-tertiary)]">
                                    +{medicine.pharmacies.length - 3} more
                                  </span>
                                )}
                              </div>
                            )}
                          </article>
                        ))}
                      </div>
                    )}

                    {!hasMedicineResults && hasPharmacyResults && (
                      <div className="space-y-2.5">
                        {result.live.pharmacies.slice(0, 4).map((pharmacy) => (
                          <Link
                            key={pharmacy.slug}
                            href={pharmacy.href}
                            onClick={close}
                            className="flex min-h-16 items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">
                                {pharmacy.name}
                              </span>
                              <span className="mt-0.5 flex min-w-0 items-center gap-1 text-xs text-[var(--text-secondary)]">
                                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span className="truncate">
                                  {pharmacy.location}
                                  {pharmacy.stocksQuery ? " · matches your search" : ""}
                                </span>
                              </span>
                            </span>
                            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                          </Link>
                        ))}
                      </div>
                    )}

                    {!hasMedicineResults && !hasPharmacyResults && result.actions.length > 0 && (
                      <div className="space-y-2.5">
                        {result.actions.slice(0, 2).map((action) => (
                          <Link
                            key={action.href}
                            href={action.href}
                            onClick={close}
                            className="flex min-h-16 items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] px-4 py-3 transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                          >
                            <span className="min-w-0">
                              <span className="block text-sm font-semibold text-[var(--text-primary)]">
                                {action.label}
                              </span>
                              <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">
                                {action.description}
                              </span>
                            </span>
                            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                          </Link>
                        ))}
                      </div>
                    )}

                    {(hasMedicineResults || hasPharmacyResults) && result.actions[0] && (
                      <Link
                        href={result.actions[0].href}
                        onClick={close}
                        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                      >
                        {result.actions[0].label}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                )}
              </div>

              {/* Avoid semantic <footer> so site-footer theme rules cannot leak in. */}
              <div className={`${styles.dialogFooter} relative shrink-0 px-4 py-2.5 sm:px-6 sm:py-3`}>
                <p className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-[var(--text-secondary)] sm:justify-between">
                  <span className="hidden sm:inline">
                    <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[var(--text-primary)]">
                      ?
                    </kbd>
                    <span className="ml-1.5">to open help</span>
                  </span>
                  <span>
                    Emergency? Call{" "}
                    <a href="tel:999" className="clinical-num font-semibold text-[var(--status-danger)] underline underline-offset-2">
                      999
                    </a>{" "}
                    or{" "}
                    <a href="tel:112" className="clinical-num font-semibold text-[var(--status-danger)] underline underline-offset-2">
                      112
                    </a>
                  </span>
                </p>
              </div>
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}
