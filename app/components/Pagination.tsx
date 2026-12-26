"use client";

/**
 * Reusable pagination control.
 *
 * Used by every admin/portal list page to handle massive datasets without
 * rendering thousands of rows. Pass it total count + current page + page size,
 * and it renders a clean pager that updates the URL `?page=N` query string.
 */

import Link from "next/link";
import { tenantHref, useTenantSlug } from "./TenantLink";

export type PaginationProps = {
  /** 1-indexed current page. */
  page: number;
  /** Total number of items across all pages. */
  total: number;
  /** Items per page. */
  pageSize: number;
  /** Base URL (without query string) for the links. */
  basePath: string;
  /** Existing query params to preserve (e.g. `?q=foo&status=active`). */
  queryParams?: Record<string, string | undefined>;
  /** Visual surface the pager is rendered on. */
  variant?: "admin" | "portal" | "platform";
  /** Query string key for the page number (default `page`). Use e.g. `cpage` when two pagers share a page. */
  pageParam?: string;
};

export function Pagination({
  page,
  total,
  pageSize,
  basePath,
  queryParams = {},
  variant = "admin",
  pageParam = "page",
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const tenantSlug = useTenantSlug();
  const base = tenantHref(tenantSlug, basePath);
  if (total <= pageSize) return null;

  const current = Math.min(Math.max(1, page), totalPages);

  const buildUrl = (p: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(queryParams)) {
      if (v && k !== pageParam) params.set(k, v);
    }
    params.set(pageParam, String(p));
    const qs = params.toString();
    return `${base}${qs ? `?${qs}` : ""}`;
  };

  const windowSize = 2;
  const start = Math.max(1, current - windowSize);
  const end = Math.min(totalPages, current + windowSize);
  const pages: number[] = [];
  for (let i = start; i <= end; i++) pages.push(i);

  const btnBase =
    "clinical-num inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-md)] px-3 text-sm font-semibold transition active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]";

  const btnIdle =
    variant === "admin"
      ? "border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-control)] hover:bg-[var(--brand-soft)] hover:text-[var(--text-primary)]"
      : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-control)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)]";

  const btnActive =
    "border border-transparent bg-[var(--brand-primary)] text-[var(--brand-on-primary)]";

  const btnDisabled =
    "cursor-not-allowed border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-tertiary)] opacity-60";

  const borderClass = "border-[var(--border-subtle)]";
  const mutedClass = "text-[var(--text-secondary)]";

  return (
    <nav
      aria-label="Pagination"
      className={`mt-6 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between ${borderClass}`}
    >
      <p className={`text-sm ${mutedClass}`}>
        Showing <strong className="clinical-num text-[var(--text-primary)]">{(current - 1) * pageSize + 1}</strong>–
        <strong className="clinical-num text-[var(--text-primary)]">{Math.min(current * pageSize, total)}</strong> of{" "}
        <strong className="clinical-num text-[var(--text-primary)]">{total}</strong>
      </p>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          {current > 1 ? (
            <Link href={buildUrl(current - 1)} className={`${btnBase} ${btnIdle}`}>
              ← Prev
            </Link>
          ) : (
            <span className={`${btnBase} ${btnDisabled}`} aria-disabled="true">← Prev</span>
          )}

          {start > 1 && (
            <>
              <Link href={buildUrl(1)} className={`${btnBase} ${btnIdle}`}>
                1
              </Link>
              {start > 2 && <span className="px-1 text-sm text-[var(--text-tertiary)]">…</span>}
            </>
          )}

          {pages.map((p) => (
            <Link
              key={p}
              href={buildUrl(p)}
              className={`${btnBase} ${p === current ? btnActive : btnIdle}`}
              aria-current={p === current ? "page" : undefined}
            >
              {p}
            </Link>
          ))}

          {end < totalPages && (
            <>
              {end < totalPages - 1 && <span className="px-1 text-sm text-[var(--text-tertiary)]">…</span>}
              <Link href={buildUrl(totalPages)} className={`${btnBase} ${btnIdle}`}>
                {totalPages}
              </Link>
            </>
          )}

          {current < totalPages ? (
            <Link href={buildUrl(current + 1)} className={`${btnBase} ${btnIdle}`}>
              Next →
            </Link>
          ) : (
            <span className={`${btnBase} ${btnDisabled}`} aria-disabled="true">Next →</span>
          )}
        </div>
      </div>
    </nav>
  );
}

export { parsePageParam } from "@/app/lib/pagination";
