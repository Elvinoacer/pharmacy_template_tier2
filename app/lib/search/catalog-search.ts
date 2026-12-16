/**
 * Shared catalog search glue: combines the fuzzy ladder with the Kenya
 * brand↔generic dictionary into helpers used by client search surfaces
 * (SearchPanel, MedicinesDirectory, GuestOrderForm, FAQ accordion).
 *
 * Pure functions + a localStorage helper guarded by `typeof window` —
 * safe in client components and node:test suites.
 */

import {
  bestSuggestion,
  MATCH_QUALITY_RANK,
  queryMatchQuality,
  splitHighlight,
  type MatchQuality,
} from "./fuzzy";
import {
  brandToGeneric,
  expandQuery,
  expandSearchTerms,
  genericToBrands,
  ALL_SYNONYM_TERMS,
} from "./synonyms";

export { expandSearchTerms };

export type CatalogSearchFields = {
  /** Primary label — gets the full match ladder (exact → fuzzy). */
  title: string;
  /** Short secondary text (category, strength) — full ladder. */
  meta?: string | null;
  /** Prose — literal containment only. */
  body?: string | null;
  /** Other literal-only haystacks (pharmacy name, city, …). */
  extra?: ReadonlyArray<string | null | undefined>;
};

export interface CatalogMatch {
  quality: MatchQuality;
  /** Term that matched the title — use it for highlight rendering. */
  titleTerm: string | null;
}

function termForTier(term: string): boolean {
  return term.length >= 3;
}

/**
 * Score one catalog row against the query, applying synonym expansion:
 * a search for "Panadol" also scores Paracetamol products.
 */
export function scoreCatalogItem(
  query: string,
  fields: CatalogSearchFields,
): CatalogMatch | null {
  const q = query.trim();
  if (!q) return null;

  const terms = expandQuery(q);
  const tokens = terms.filter(termForTier);
  const usable = tokens.length > 0 ? tokens : [q.toLowerCase()];

  let bestQuality: MatchQuality = "none";
  let bestTerm: string | null = null;
  for (const term of usable) {
    for (const candidate of [fields.title, fields.meta ?? ""]) {
      if (!candidate) continue;
      const quality = queryMatchQuality(term, candidate);
      if (quality !== "none" && MATCH_QUALITY_RANK[quality] > MATCH_QUALITY_RANK[bestQuality]) {
        bestQuality = quality;
        bestTerm = term;
      }
    }
  }

  // Prose and secondary haystacks: literal containment of any term only.
  if (bestQuality === "none" || MATCH_QUALITY_RANK[bestQuality] < MATCH_QUALITY_RANK.contains) {
    const literals = [fields.body, ...(fields.extra ?? [])].filter(
      (value): value is string => typeof value === "string" && value.length > 0,
    );
    for (const literal of literals) {
      const lower = literal.toLowerCase();
      if (usable.some((term) => lower.includes(term))) {
        return { quality: "contains", titleTerm: null };
      }
    }
  }

  return bestQuality === "none" ? null : { quality: bestQuality, titleTerm: bestTerm };
}

/** Rank catalog items by match quality (stable within tiers). */
export function rankCatalog<T>(
  query: string,
  items: readonly T[],
  getFields: (item: T) => CatalogSearchFields,
): Array<{ item: T; match: CatalogMatch }> {
  const ranked: Array<{ item: T; match: CatalogMatch }> = [];
  for (const item of items) {
    const match = scoreCatalogItem(query, getFields(item));
    if (!match) continue;
    ranked.push({ item, match });
  }
  ranked.sort(
    (a, b) => MATCH_QUALITY_RANK[b.match.quality] - MATCH_QUALITY_RANK[a.match.quality],
  );
  return ranked;
}

/**
 * "Did you mean …" for zero-result screens. Prefers real catalog titles,
 * falls back to the brand/generic dictionary.
 */
export function didYouMean(query: string, titles: readonly string[]): string | null {
  const clean = titles.filter((t) => t && t.trim());
  return (
    bestSuggestion(query, clean) ??
    bestSuggestion(query, ALL_SYNONYM_TERMS)
  );
}

export interface BrandInsight {
  /** e.g. "Panadol" */
  brand: string;
  /** e.g. "paracetamol" */
  generic: string;
}

/**
 * When the query is a known brand (or generic), surface the link so the UI
 * can show "Panadol is the brand name for paracetamol".
 */
export function brandInsight(query: string): BrandInsight | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const firstToken = q.split(/\s+/)[0] ?? "";
  const brand = brandToGeneric(q) ?? brandToGeneric(firstToken);
  if (brand) {
    return { brand: q, generic: brand };
  }
  return null;
}

/** Title split into before/highlight/after for a query, synonym-aware. */
export function highlightTitle(
  title: string,
  query: string,
): { before: string; match: string; after: string } | null {
  const terms = expandQuery(query.trim()).filter(termForTier);
  for (const term of terms.length ? terms : [query.trim().toLowerCase()]) {
    const split = splitHighlight(title, term);
    if (split) return split;
  }
  return null;
}

/** Recent-search memory (client only). */
export const RECENT_SEARCH_KEY = "afyvia:recent-searches";
export const RECENT_SEARCH_LIMIT = 8;

export function loadRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCH_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 1)
      .slice(0, RECENT_SEARCH_LIMIT);
  } catch {
    return [];
  }
}

export function rememberRecentSearch(query: string): string[] {
  const value = query.trim();
  if (value.length < 2) return loadRecentSearches();
  const next = [value, ...loadRecentSearches().filter((entry) => entry.toLowerCase() !== value.toLowerCase())]
    .slice(0, RECENT_SEARCH_LIMIT);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(next));
    } catch {
      /* private mode — ignore */
    }
  }
  return next;
}

export function forgetRecentSearch(query: string): string[] {
  const next = loadRecentSearches().filter((entry) => entry !== query);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }
  return next;
}

/** Jump-straight-to-action shortcuts derived from the query. */
export interface SearchIntent {
  label: string;
  description: string;
  href: string;
}

const INTENT_RULES: ReadonlyArray<{
  keywords: readonly string[];
  label: string;
  description: string;
  path: string;
}> = [
  {
    keywords: ["refill", "repeat", "renew", "run out", "running out"],
    label: "Refill a prescription",
    description: "Scan or type your medication and pick it up",
    path: "/refill",
  },
  {
    keywords: ["prescription", "upload", "rx", "script", "photo of"],
    label: "Upload a prescription",
    description: "Snap a photo — the pharmacist checks it",
    path: "/prescription",
  },
  {
    keywords: ["vaccin", "immunis", "immuniz", "jab", "flu shot", "hpv", "yellow fever"],
    label: "Book a vaccination",
    description: "Pick a slot at a pharmacy near you",
    path: "/vaccinations/book",
  },
  {
    keywords: ["deliver", "delivery", "rider", "bring", "send"],
    label: "Order for delivery",
    description: "Reserve stock and have it brought to you",
    path: "/order",
  },
  {
    keywords: ["malaria", "coartem", "artemether", "fever", "flu", "cough", "cold", "headache", "pain", "diarrhoea", "diarrhea", "vomit"],
    label: "Feel unwell? Check it first",
    description: "60-second self-care triage, no account needed",
    path: "/how-do-you-feel",
  },
  {
    keywords: ["pharmacy near", "near me", "closest", "open now", "24 hour", "nearby"],
    label: "Find a pharmacy",
    description: "Verified pharmacies, live stock, near you",
    path: "/pharmacies",
  },
];

export function intentShortcuts(query: string, base = ""): SearchIntent[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const seen = new Set<string>();
  const out: SearchIntent[] = [];
  for (const rule of INTENT_RULES) {
    if (!rule.keywords.some((keyword) => q.includes(keyword))) continue;
    if (seen.has(rule.path)) continue;
    seen.add(rule.path);
    out.push({ label: rule.label, description: rule.description, href: `${base}${rule.path}` });
  }
  return out.slice(0, 3);
}

/** Stable anchor id for a FAQ question (used for deep links). */
export function faqAnchor(question: string): string {
  const slug = question
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return `faq-${slug || "item"}`;
}

/** Generic → brands chip data for "also sold as" hints. */
export function alsoSoldAs(query: string): readonly string[] {
  return genericToBrands(query.trim());
}
