/**
 * Fuzzy search primitives shared by server catalog search and client components.
 *
 * Pure functions only: no `server-only` import, no DOM access, no side effects —
 * safe to import from React client components and from node:test suites.
 *
 * Ranking ladder (best → worst):
 *   exact > prefix > contains > subsequence > fuzzy (typo) > none
 */

export type MatchQuality = "exact" | "prefix" | "contains" | "subsequence" | "fuzzy" | "none";

export const MATCH_QUALITY_RANK: Record<MatchQuality, number> = {
  exact: 5,
  prefix: 4,
  contains: 3,
  subsequence: 2,
  fuzzy: 1,
  none: 0,
};

/**
 * Levenshtein edit distance with an early-exit ceiling.
 * When the true distance can no longer be <= `max`, returns `max + 1`.
 * This keeps worst-case work bounded for typo checks on long drug names.
 */
export function levenshtein(a: string, b: string, max = Infinity): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let prev = new Array<number>(b.length + 1);
  let curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (curr[j] < rowMin) rowMin = curr[j];
    }
    if (rowMin > max) return max + 1;
    const swap = prev;
    prev = curr;
    curr = swap;
  }
  return prev[b.length];
}

/**
 * How many typos we tolerate for a term of the given length.
 * Longer drug names (amoxicillin, clarithromycin…) get more slack:
 * one typo per ~4 characters, capped at 3.
 */
export function typoBudget(length: number): number {
  if (length <= 3) return 0;
  if (length <= 5) return 1;
  if (length <= 9) return 2;
  return 3;
}

function normalizeTerm(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * True when `query` is within the typo budget of `candidate`.
 * The budget is computed from the longer of the two terms so that a short
 * typo of a long drug name ("amoxilin" → "amoxicillin", distance 3) still
 * matches.
 */
export function isTypoOf(query: string, candidate: string): boolean {
  const q = normalizeTerm(query);
  const c = normalizeTerm(candidate);
  if (!q || !c) return false;
  if (q === c) return false;
  const budget = typoBudget(Math.max(q.length, c.length));
  return levenshtein(q, c, budget) <= budget;
}

/**
 * True when every character of `query` appears in `candidate` in order.
 * Powers "type-ahead without typing everything": `amox` → `amoxicillin`.
 */
export function isSubsequenceOf(query: string, candidate: string): boolean {
  const q = normalizeTerm(query);
  const c = normalizeTerm(candidate);
  if (!q || !c) return false;
  if (q.length > c.length) return false;
  let cursor = 0;
  for (const ch of c) {
    if (ch === q[cursor]) {
      cursor += 1;
      if (cursor === q.length) return true;
    }
  }
  return false;
}

/** Best match quality of `query` against a single `candidate` term. */
export function queryMatchQuality(query: string, candidate: string): MatchQuality {
  const q = normalizeTerm(query);
  const c = normalizeTerm(candidate);
  if (!q || !c) return "none";
  if (q === c) return "exact";
  if (c.startsWith(q)) return "prefix";
  if (c.includes(q)) return "contains";
  if (isSubsequenceOf(q, c)) return "subsequence";
  if (isTypoOf(q, c)) return "fuzzy";
  return "none";
}

/** Best quality across a haystack of several searchable terms. */
export function bestMatchQuality(query: string, candidates: readonly string[]): MatchQuality {
  let best: MatchQuality = "none";
  for (const candidate of candidates) {
    const quality = queryMatchQuality(query, candidate);
    if (quality === "exact") return "exact";
    if (MATCH_QUALITY_RANK[quality] > MATCH_QUALITY_RANK[best]) best = quality;
  }
  return best;
}

export interface RankedMatch<T> {
  item: T;
  quality: MatchQuality;
}

/**
 * Rank items by match quality (stable within a tier — input order is kept,
 * so callers can pre-sort by price, popularity, stock, …).
 */
export function byMatchQuality<T>(
  query: string,
  items: readonly T[],
  getText: (item: T) => string | readonly string[],
): RankedMatch<T>[] {
  const ranked: RankedMatch<T>[] = [];
  for (const item of items) {
    const text = getText(item);
    const candidates = typeof text === "string" ? [text] : text;
    const quality = bestMatchQuality(query, candidates);
    if (quality === "none") continue;
    ranked.push({ item, quality });
  }
  ranked.sort((a, b) => MATCH_QUALITY_RANK[b.quality] - MATCH_QUALITY_RANK[a.quality]);
  return ranked;
}

/**
 * "Did you mean …" helper for zero-result searches.
 * Candidates are dictionary terms (brand names, generics), not the catalog
 * that just produced zero hits — so prefix and contains matches are valid
 * suggestions too. Ranks by match quality first, then edit distance.
 * Returns null when nothing is close enough to suggest.
 */
export function bestSuggestion(
  query: string,
  candidates: readonly string[],
): string | null {
  let best: { term: string; rank: number; distance: number } | null = null;
  for (const candidate of candidates) {
    const quality = queryMatchQuality(query, candidate);
    if (quality === "none" || quality === "exact") continue;
    const rank = MATCH_QUALITY_RANK[quality];
    const distance = levenshtein(normalizeTerm(query), normalizeTerm(candidate));
    if (
      !best ||
      rank > best.rank ||
      (rank === best.rank && distance < best.distance)
    ) {
      best = { term: candidate, rank, distance };
    }
  }
  return best ? best.term : null;
}

export interface HighlightRange {
  start: number;
  end: number;
}

/**
 * Locate the slice of `text` to highlight for `query`.
 * Prefers a literal substring; falls back to the span covering the first
 * and last characters of a subsequence match (so "amox" highlights
 * "amox" inside "amoxicillin"). Returns null when nothing usable matches.
 */
export function highlightRange(text: string, query: string): HighlightRange | null {
  const q = normalizeTerm(query);
  if (!q) return null;
  const lower = text.toLowerCase();

  const direct = lower.indexOf(q);
  if (direct !== -1) {
    return { start: direct, end: direct + q.length };
  }

  let cursor = 0;
  let first = -1;
  let last = -1;
  for (let i = 0; i < lower.length; i++) {
    if (lower[i] === q[cursor]) {
      if (first === -1) first = i;
      last = i;
      cursor += 1;
      if (cursor === q.length) break;
    }
  }
  if (cursor === q.length && first !== -1) {
    return { start: first, end: last + 1 };
  }
  return null;
}

/** Split text into before / highlighted / after segments for rendering. */
export function splitHighlight(
  text: string,
  query: string,
): { before: string; match: string; after: string } | null {
  const range = highlightRange(text, query);
  if (!range) return null;
  return {
    before: text.slice(0, range.start),
    match: text.slice(range.start, range.end),
    after: text.slice(range.end),
  };
}
