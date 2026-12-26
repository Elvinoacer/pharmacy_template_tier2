"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import TenantLink from "./TenantLink";
import { faqs } from "../lib/data";
import {
  faqAnchor,
  highlightTitle,
  rankCatalog,
} from "@/app/lib/search/catalog-search";

export type FaqEntry = { category: string; question: string; answer: string };

export default function FaqAccordion({
  initialCategory,
  limit,
  /** Per-tenant list from the storefront template layer; defaults to the shared template corpus. */
  items = faqs,
}: {
  initialCategory?: string;
  limit?: number;
  items?: FaqEntry[];
}) {
  const categories = useMemo(
    () => Array.from(new Set(items.map((f) => f.category))),
    [items],
  );
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory || "All");
  const [openId, setOpenId] = useState<number | null>(0);

  // Deep link: /faq#faq-<slug> opens and scrolls to that answer.
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.startsWith("#faq-")) return;
    const index = items.findIndex((f) => `#${faqAnchor(f.question)}` === hash);
    if (index === -1) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time URL -> state sync
    setOpenId(index);
    const t = window.setTimeout(() => {
      document.getElementById(faqAnchor(items[index].question))?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 120);
    return () => window.clearTimeout(t);
  }, [items]);

  const ranked = useMemo(() => {
    const trimmed = query.trim();
    if (trimmed) {
      return rankCatalog(trimmed, items, (f) => ({
        title: f.question,
        meta: f.category,
        body: f.answer,
      })).map((entry) => entry.item);
    }
    return items;
  }, [items, query]);

  const filtered = useMemo(() => {
    let list = ranked;
    if (category !== "All") list = list.filter((f) => f.category === category);
    if (limit) list = list.slice(0, limit);
    return list;
  }, [ranked, category, limit]);

  const filterClass = (active: boolean) =>
    `afyvia-focus-ring inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full border px-4 text-xs font-semibold transition-colors sm:min-h-10 ${
      active
        ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
        : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)]"
    }`;

  return (
    <div className="min-w-0">
      <div className="space-y-4">
        <div className="relative min-w-0">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]"
            aria-hidden="true"
          />
          <input
            type="search"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions (e.g. prescription, M-Pesa, delivery)"
            className="afyvia-focus-ring h-12 w-full min-w-0 rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] pl-10 pr-4 text-base text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-primary)]"
            aria-label="Search FAQs"
          />
        </div>

        <div
          className="flex flex-wrap gap-2"
          aria-label="Filter FAQs by topic"
        >
          <button
            type="button"
            onClick={() => setCategory("All")}
            className={filterClass(category === "All")}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={filterClass(category === c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-3" role="list">
        {filtered.length === 0 && (
          <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-control)] bg-[var(--bg-surface-subtle)] px-5 py-8 text-center">
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              No questions match your search. Try another term or{" "}
              <TenantLink
                href="/contact"
                className="font-semibold text-[var(--brand-primary)] underline underline-offset-4"
              >
                contact us
              </TenantLink>
              .
            </p>
          </div>
        )}

        {filtered.map((faq, i) => {
          const id = items.indexOf(faq);
          const open = openId === id;
          const anchor = faqAnchor(faq.question);
          const highlight = query.trim()
            ? highlightTitle(faq.question, query.trim())
            : null;
          return (
            <div
              key={`${faq.question}-${i}`}
              id={anchor}
              className={`scroll-mt-28 overflow-hidden rounded-[var(--radius-lg)] border bg-[var(--bg-surface)] transition-colors ${
                open
                  ? "border-[var(--brand-primary)]"
                  : "border-[var(--border-subtle)]"
              }`}
              role="listitem"
            >
              <button
                type="button"
                className="afyvia-focus-ring flex min-h-14 w-full min-w-0 cursor-pointer items-start justify-between gap-4 px-4 py-4 text-left transition-colors hover:bg-[var(--bg-surface-subtle)] sm:px-5"
                onClick={() => setOpenId(open ? null : id)}
                aria-expanded={open}
              >
                <span className="min-w-0 flex-1">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--brand-primary)]">
                    {faq.category}
                  </span>
                  <span className="block break-words text-[15px] font-semibold leading-snug text-[var(--text-primary)] sm:text-base">
                    {highlight ? (
                      <>
                        {highlight.before}
                        <mark className="rounded bg-[var(--brand-soft)] px-0.5 text-[var(--brand-primary)]">
                          {highlight.match}
                        </mark>
                        {highlight.after}
                      </>
                    ) : (
                      faq.question
                    )}
                  </span>
                </span>
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--brand-soft)] text-[var(--brand-primary)] transition-transform duration-150 ${
                    open ? "rotate-45" : ""
                  }`}
                  aria-hidden="true"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>

              {open && (
                <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 pb-5 pt-4 sm:px-5">
                  <p className="max-w-[68ch] break-words text-sm leading-relaxed text-[var(--text-secondary)]">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
