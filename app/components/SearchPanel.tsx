"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SearchAssistFallback from "./assist/SearchAssistFallback";
import {
  alsoSoldAs,
  brandInsight,
  didYouMean,
  faqAnchor,
  forgetRecentSearch,
  highlightTitle,
  intentShortcuts,
  loadRecentSearches,
  rankCatalog,
  rememberRecentSearch,
  type CatalogMatch,
} from "@/app/lib/search/catalog-search";
import type { MatchQuality } from "@/app/lib/search/fuzzy";

export type SearchCorpus = {
  medicines: Array<{ slug: string; title: string; body: string; meta?: string; imageUrl?: string | null }>;
  services: Array<{ slug: string; title: string; body: string; imageUrl?: string | null }>;
  vaccines: Array<{ slug: string; title: string; body: string; meta?: string }>;
  categories: Array<{ slug: string; title: string; body: string }>;
  articles: Array<{ slug: string; title: string; body: string; meta?: string }>;
  faqs: Array<{ question: string; answer: string; category?: string }>;
};

export type SearchResults = {
  medicines: Array<{ slug: string; title: string; body: string; meta?: string; imageUrl?: string | null; href: string }>;
  services: Array<{ slug: string; title: string; body: string; imageUrl?: string | null; href: string }>;
  vaccines: Array<{ slug: string; title: string; body: string; meta?: string; href: string }>;
  categories: Array<{ slug: string; title: string; body: string; href: string }>;
  articles: Array<{ slug: string; title: string; body: string; meta?: string; href: string }>;
};

function takeTop<T>(
  ranked: Array<{ item: T; match: CatalogMatch }>,
  limit: number,
): T[] {
  return ranked.slice(0, limit).map((entry) => entry.item);
}

function search(corpus: SearchCorpus, base: string, q: string): SearchResults {
  const query = q.trim();
  if (!query) {
    return {
      medicines: corpus.medicines.slice(0, 8).map((m) => ({ ...m, href: `${base}/medicines/${m.slug}` })),
      services: corpus.services.slice(0, 6).map((s) => ({ ...s, href: `${base}/services/${s.slug}` })),
      vaccines: corpus.vaccines.slice(0, 6).map((v) => ({ ...v, href: `${base}/vaccinations/${v.slug}` })),
      categories: corpus.categories.slice(0, 6).map((c) => ({ ...c, href: `${base}/medicines/${c.slug}` })),
      articles: corpus.articles.slice(0, 4).map((a) => ({ ...a, href: `${base}/health/${a.slug}` })),
    };
  }
  return {
    medicines: takeTop(
      rankCatalog(query, corpus.medicines, (m) => ({ title: m.title, meta: m.meta, body: m.body })),
      10,
    ).map((m) => ({ ...m, href: `${base}/medicines/${m.slug}` })),
    services: takeTop(
      rankCatalog(query, corpus.services, (s) => ({ title: s.title, body: s.body })),
      6,
    ).map((s) => ({ ...s, href: `${base}/services/${s.slug}` })),
    vaccines: takeTop(
      rankCatalog(query, corpus.vaccines, (v) => ({ title: v.title, meta: v.meta, body: v.body })),
      6,
    ).map((v) => ({ ...v, href: `${base}/vaccinations/${v.slug}` })),
    categories: takeTop(
      rankCatalog(query, corpus.categories, (c) => ({ title: c.title, body: c.body })),
      6,
    ).map((c) => ({ ...c, href: `${base}/medicines/${c.slug}` })),
    articles: takeTop(
      rankCatalog(query, corpus.articles, (a) => ({ title: a.title, meta: a.meta, body: a.body })),
      5,
    ).map((a) => ({ ...a, href: `${base}/health/${a.slug}` })),
  };
}

const suggestions = ["panadol", "refill", "vaccination", "malaria", "delivery", "blood pressure"];

const QUALITY_LABEL: Partial<Record<MatchQuality, string>> = {
  fuzzy: "close spelling",
  subsequence: "partial match",
};

export default function SearchPanel({
  base,
  corpus,
  initial,
  initialQuery = "",
}: {
  base: string;
  corpus: SearchCorpus;
  initial: SearchResults;
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [touched, setTouched] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // localStorage is an external system; reading it in an effect (not the
    // initial state) also avoids a hydration mismatch between SSR and client.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time external store read
    setRecent(loadRecentSearches());
  }, []);

  useEffect(() => {
    if (!touched) return;
    const t = setTimeout(() => {
      const path = query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : "/search";
      window.history.replaceState(null, "", path);
    }, 250);
    return () => clearTimeout(t);
  }, [query, touched]);

  const commitSearch = useCallback((value: string) => {
    const trimmed = value.trim();
    if (trimmed.length >= 2) setRecent(rememberRecentSearch(trimmed));
  }, []);

  const results = useMemo(
    () => (touched || initialQuery.trim() ? search(corpus, base, query) : initial),
    [corpus, base, query, touched, initial, initialQuery],
  );
  const faqRanked = useMemo(
    () =>
      query.trim()
        ? rankCatalog(query.trim(), corpus.faqs, (f) => ({
            title: f.question,
            meta: f.category,
            body: f.answer,
          })).slice(0, 5)
        : [],
    [corpus.faqs, query],
  );
  const total =
    results.medicines.length +
    results.services.length +
    results.vaccines.length +
    results.categories.length +
    results.articles.length +
    faqRanked.length;

  const suggestion = useMemo(() => {
    if (!query.trim() || total > 0) return null;
    const titles = [
      ...corpus.medicines.map((m) => m.title),
      ...corpus.vaccines.map((v) => v.title),
      ...corpus.categories.map((c) => c.title),
      ...corpus.services.map((s) => s.title),
    ];
    return didYouMean(query.trim(), titles);
  }, [query, total, corpus]);

  const insight = useMemo(() => brandInsight(query), [query]);
  const soldAs = useMemo(
    () => (insight && insight.generic ? alsoSoldAs(insight.generic).slice(0, 4) : []),
    [insight],
  );
  const intents = useMemo(() => intentShortcuts(query, base), [query, base]);

  const applySuggestion = (value: string) => {
    setQuery(value);
    setTouched(true);
    commitSearch(value);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <div className="min-w-0" onClickCapture={() => commitSearch(query)}>
      <form
        action={`${base}/search`}
        method="GET"
        onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          commitSearch(query);
        }}
        className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-[var(--elev-1)] sm:p-3.5"
      >
        <div className="flex min-w-0 flex-row items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3-3" strokeLinecap="round" />
            </svg>
            <input
              ref={inputRef}
              type="search"
              inputMode="search"
              enterKeyHint="search"
              name="q"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setTouched(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) {
                  e.preventDefault();
                  setQuery("");
                  setTouched(true);
                }
              }}
              placeholder="Search medicines, brands, services…"
              className="min-h-10 w-full min-w-0 rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] py-2 pl-9 pr-3 text-base text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-soft)] sm:pr-10 sm:text-sm"
              aria-label={base ? "Search this pharmacy" : "Search medicines, services, and vaccines"}
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-1.5 py-0.5 font-mono text-xs font-semibold text-[var(--text-tertiary)] sm:block" aria-hidden>
              /
            </kbd>
          </div>
          <button
            type="submit"
            className="inline-flex min-h-10 w-auto shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
          >
            Search
          </button>
        </div>
      </form>

      {!query.trim() && (
        <div className="mt-4 sm:mt-5">
          {recent.length > 0 && (
            <div className="mb-3">
              <p className="text-xs leading-5 text-[var(--text-secondary)]">Your recent searches</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {recent.map((entry) => (
                  <span
                    key={entry}
                    className="group inline-flex min-h-9 items-center overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                  >
                    <button
                      type="button"
                      onClick={() => applySuggestion(entry)}
                      className="min-h-9 px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--brand-soft)]"
                    >
                      {entry}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecent(forgetRecentSearch(entry))}
                      className="flex h-full min-h-9 min-w-9 items-center justify-center text-sm text-[var(--text-secondary)] transition hover:bg-[var(--brand-soft)] hover:text-[var(--text-primary)]"
                      aria-label={`Remove ${entry} from recent searches`}
                    >
                      ×
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setRecent([]);
                    try {
                      window.localStorage.removeItem("afyvia:recent-searches");
                    } catch {
                      /* ignore */
                    }
                  }}
                  className="min-h-9 px-2 text-xs font-semibold text-[var(--text-secondary)] underline-offset-2 hover:text-[var(--brand-primary)] hover:underline"
                >
                  Clear all
                </button>
              </div>
            </div>
          )}
          <p className="text-xs leading-5 text-[var(--text-secondary)]">Popular searches</p>
          <div
            data-lenis-prevent-horizontal
            className="mt-2 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => applySuggestion(suggestion)}
                className="min-h-9 shrink-0 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold capitalize text-[var(--text-primary)] transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
              >
                {suggestion}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs leading-5 text-[var(--text-secondary)]">
            Brand names work too — try <span className="font-semibold text-[var(--text-primary)]">Panadol</span> or{" "}
            <span className="font-semibold text-[var(--text-primary)]">Brufen</span>. Misspellings are forgiven.
          </p>
        </div>
      )}

      {query.trim() && (
        <div className="mt-5 flex min-w-0 items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-3 sm:mt-6 sm:px-4">
          <p className="min-w-0 text-sm text-[var(--text-secondary)]" role="status" aria-live="polite">
            {total === 0 ? "No results for" : `${total} result${total === 1 ? "" : "s"} for`}{" "}
            <span className="break-words font-semibold text-[var(--text-primary)]">“{query}”</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTouched(true);
            }}
            className="inline-flex min-h-11 shrink-0 items-center px-2 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
          >
            Clear
          </button>
        </div>
      )}

      {query.trim() && total === 0 && (
        <div className="mt-4 space-y-4">
          {suggestion && (
            <div className="rounded-2xl border border-[color-mix(in_srgb,var(--brand)_40%,var(--card))] bg-[var(--brand-soft)]/40 px-4 py-3.5">
              <p className="text-sm text-[var(--muted)]">Did you mean…</p>
              <button
                type="button"
                onClick={() => applySuggestion(suggestion)}
                className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--brand)] bg-[var(--card)] px-4 text-sm font-bold text-[var(--brand)] shadow-sm transition hover:bg-[var(--brand-tint)]"
              >
                {suggestion}
                <span aria-hidden>→</span>
              </button>
            </div>
          )}
          {insight && (
            <div className="rounded-2xl border border-[color-mix(in_srgb,var(--foreground)_48%,var(--card))] bg-[var(--card-elev)] px-4 py-3.5 text-sm">
              <p className="text-[var(--muted)]">
                <span className="font-semibold capitalize text-[var(--foreground)]">{insight.brand}</span> is a brand
                name — its generic is{" "}
                <button
                  type="button"
                  onClick={() => applySuggestion(insight.generic)}
                  className="font-semibold text-[var(--brand)] underline underline-offset-2"
                >
                  {insight.generic}
                </button>
                . Searching for the generic usually finds more options.
              </p>
            </div>
          )}
          {intents.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-3">
              {intents.map((intent) => (
                <Link
                  key={intent.href}
                  href={intent.href}
                  onClick={() => commitSearch(query)}
                  className="rounded-2xl border border-[color-mix(in_srgb,var(--foreground)_48%,var(--card))] bg-[var(--card-elev)] px-4 py-3 transition hover:border-[var(--brand)] hover:shadow-md"
                >
                  <p className="text-sm font-semibold text-[var(--foreground)]">{intent.label}</p>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">{intent.description}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {query.trim() && total === 0 && <SearchAssistFallback query={query} base={base} />}

      {query.trim() && total > 0 && insight && (
        <p className="mt-4 rounded-xl border border-[color-mix(in_srgb,var(--brand)_35%,var(--card))] bg-[var(--brand-soft)]/30 px-3.5 py-2.5 text-xs leading-5 text-[var(--muted)]">
          <span className="font-semibold capitalize text-[var(--foreground)]">{insight.brand}</span> is the brand name
          for{" "}
          <button
            type="button"
            onClick={() => applySuggestion(insight.generic)}
            className="font-semibold text-[var(--brand)] underline underline-offset-2"
          >
            {insight.generic}
          </button>
          {soldAs.length > 0 && (
            <>
              {" "}— also sold as {soldAs.join(", ")}
            </>
          )}
          . Typos are forgiven too.
        </p>
      )}

      {(query.trim() || !touched) && total > 0 && (
        <div className="mt-7 space-y-8 sm:mt-8 sm:space-y-10">
          {results.medicines.length > 0 && (
            <ResultGroup title="Medicines" count={results.medicines.length}>
              {results.medicines.map((m) => (
                <ResultCard
                  key={m.slug}
                  href={m.href}
                  title={m.title}
                  body={m.body}
                  meta={m.meta}
                  imageUrl={m.imageUrl}
                  imageKind="medicine"
                  query={query.trim()}
                />
              ))}
              {query.trim() && (
                <div className="pt-2 text-right">
                  <Link
                    href={`/medicines?q=${encodeURIComponent(query.trim())}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline"
                  >
                    View all matching medicines in catalogue →
                  </Link>
                </div>
              )}
            </ResultGroup>
          )}
          {results.services.length > 0 && (
            <ResultGroup title="Services" count={results.services.length}>
              {results.services.map((s) => (
                <ResultCard
                  key={s.slug}
                  href={s.href}
                  title={s.title}
                  body={s.body}
                  imageUrl={s.imageUrl}
                  imageKind="service"
                  query={query.trim()}
                />
              ))}
            </ResultGroup>
          )}
          {results.vaccines.length > 0 && (
            <ResultGroup title="Vaccines" count={results.vaccines.length}>
              {results.vaccines.map((v) => (
                <ResultCard key={v.slug} href={v.href} title={v.title} body={v.body} meta={v.meta} query={query.trim()} />
              ))}
            </ResultGroup>
          )}
          {results.categories.length > 0 && (
            <ResultGroup title="Medicine categories" count={results.categories.length}>
              {results.categories.map((c) => (
                <ResultCard key={c.slug} href={c.href} title={c.title} body={c.body} query={query.trim()} />
              ))}
            </ResultGroup>
          )}
          {results.articles.length > 0 && (
            <ResultGroup title="Health articles" count={results.articles.length}>
              {results.articles.map((a) => (
                <ResultCard key={a.slug} href={a.href} title={a.title} body={a.body} meta={a.meta} query={query.trim()} />
              ))}
            </ResultGroup>
          )}
          {faqRanked.length > 0 && (
            <ResultGroup title="FAQs" count={faqRanked.length}>
              {faqRanked.map(({ item: f, match }) => (
                <ResultCard
                  key={f.question}
                  href={`${base}/faq#${faqAnchor(f.question)}`}
                  title={f.question}
                  body={f.answer}
                  meta={f.category}
                  quality={match.quality}
                  query={query.trim()}
                />
              ))}
            </ResultGroup>
          )}
          {intents.length > 0 && (
            <section className="min-w-0">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand)] sm:text-xs sm:tracking-[0.18em]">
                Do this next
              </h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {intents.map((intent) => (
                  <Link
                    key={intent.href}
                    href={intent.href}
                    onClick={() => commitSearch(query)}
                    className="rounded-2xl border border-[color-mix(in_srgb,var(--foreground)_48%,var(--card))] bg-[var(--card-elev)] px-4 py-3 transition hover:border-[var(--brand)] hover:shadow-md"
                  >
                    <p className="text-sm font-semibold text-[var(--foreground)]">{intent.label}</p>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">{intent.description}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function ResultGroup({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section className="min-w-0">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand)] sm:text-xs sm:tracking-[0.18em]">
          {title}
        </h2>
        <span className="rounded-full border border-[color-mix(in_srgb,var(--foreground)_48%,var(--card))] bg-[var(--brand-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--brand-deep)]">
          {count}
        </span>
      </div>
      <div className="mt-3 grid gap-2.5 sm:gap-3">{children}</div>
    </section>
  );
}

function ResultCard({
  href,
  title,
  body,
  meta,
  imageUrl,
  imageKind,
  query,
  quality,
}: {
  href: string;
  title: string;
  body: string;
  meta?: string;
  imageUrl?: string | null;
  imageKind?: "medicine" | "service";
  query?: string;
  quality?: MatchQuality;
}) {
  const highlight = query ? highlightTitle(title, query) : null;
  const qualityLabel = quality ? QUALITY_LABEL[quality] : undefined;
  return (
    <Link
      href={href}
      className="afyvia-hover-card group block min-w-0 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--elev-1)] transition hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] sm:p-4"
    >
      <div className="flex min-w-0 items-start justify-between gap-3">
        {imageKind && (
          <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] sm:h-20 sm:w-20">
            <Image
              unoptimized
              src={imageUrl || (imageKind === "medicine" ? "/images/studio/story-search-stock.webp" : "/images/studio/partner-pharmacy.webp")}
              alt={imageUrl ? title : ""}
              fill
              sizes="80px"
              className={imageKind === "medicine" && imageUrl ? "object-contain p-2" : "object-cover"}
            />
          </span>
        )}
        <div className="min-w-0 flex-1">
          {meta && <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">{meta}</p>}
          <p
            className={`${meta ? "mt-1" : ""} break-words text-[15px] font-semibold leading-5 text-[var(--text-primary)] sm:text-base`}
            style={{ fontFamily: "var(--font-display), serif" }}
          >
            {highlight ? (
              <>
                {highlight.before}
                <mark className="rounded bg-[var(--brand-soft)] px-0.5 text-[var(--brand-primary)]">{highlight.match}</mark>
                {highlight.after}
              </>
            ) : (
              title
            )}
          </p>
          {body && (
            <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-[var(--text-secondary)] sm:text-sm sm:leading-relaxed">
              {body}
            </p>
          )}
          {qualityLabel && (
            <p className="mt-1 text-xs font-medium text-[var(--text-tertiary)]">
              Matched by {qualityLabel}
            </p>
          )}
        </div>
        <span className="mt-1 shrink-0 text-lg leading-none text-[var(--text-tertiary)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--brand-primary)]" aria-hidden>
          →
        </span>
      </div>
    </Link>
  );
}
