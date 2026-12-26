"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useTenantHref } from "./TenantLink";

export default function MedicinesFilterBar({
  q,
  category,
  categoryOptions,
  /** @deprecated use categoryOptions */
  dbCategorySlugs,
  trailing,
  preserveParams,
}: {
  q?: string;
  category?: string;
  categoryOptions?: Array<{ slug: string; name: string }>;
  dbCategorySlugs?: string[];
  /** Optional action after Search (e.g. photo search button). */
  trailing?: ReactNode;
  /** Extra GET params that should survive search/category changes (e.g. pharmacy). */
  preserveParams?: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const medicinesHref = useTenantHref("/medicines");

  const options =
    categoryOptions && categoryOptions.length > 0
      ? categoryOptions
      : (dbCategorySlugs || []).map((slug) => ({
          slug,
          name: slug.replace(/-/g, " "),
        }));

  const appendPreserved = (params: URLSearchParams) => {
    for (const [key, value] of Object.entries(preserveParams || {})) {
      if (value) params.set(key, value);
    }
  };

  function onCategoryChange(v: string) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (v && v !== "all") params.set("category", v);
    appendPreserved(params);
    const qs = params.toString();
    router.push(qs ? `${medicinesHref}?${qs}` : medicinesHref);
  }

  return (
    <form className="flex flex-wrap items-center gap-2" action={medicinesHref} method="GET">
      {Object.entries(preserveParams || {}).map(([key, value]) =>
        value ? <input key={key} type="hidden" name={key} value={value} /> : null,
      )}
      <div className="relative min-w-0 flex-1 basis-full sm:basis-auto sm:min-w-[200px]">
        <input
          name="q"
          type="search"
          inputMode="search"
          enterKeyHint="search"
          defaultValue={q || ""}
          placeholder="Search medicine, generic or brand…"
          aria-label="Search medicines"
          className="min-h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-base text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-soft)] md:text-sm"
        />
      </div>
      <select
        name="category"
        aria-label="Filter by category"
        defaultValue={category || "all"}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="min-h-10 min-w-[132px] flex-1 rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] py-2 pl-3.5 pr-8 text-base capitalize text-[var(--text-primary)] outline-none transition focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-soft)] sm:flex-none md:text-sm"
      >
        <option value="all">All categories</option>
        {options.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="inline-flex min-h-10 w-auto shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] active:scale-[0.98]"
      >
        Search
      </button>
      {trailing}
    </form>
  );
}
