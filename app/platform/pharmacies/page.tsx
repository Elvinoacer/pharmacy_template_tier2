import Link from "next/link";
import { ArrowUpRight, MapPin, Search, Store } from "lucide-react";
import { prismaUnscoped } from "@/app/lib/db";
import type { PharmacyStatus } from "@/app/generated/prisma/client";
import { Pagination } from "@/app/components/Pagination";
import { parsePageParam } from "@/app/lib/pagination";
import { formatStatus, statusBadgeClass } from "@/app/components/platform/status";

export const metadata = { title: "Pharmacies" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

const STATUS_TABS = [
  { value: "review", label: "Awaiting review" },
  { value: "", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
  { value: "approved", label: "Approved (pre-launch)" },
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under review" },
  { value: "needs_info", label: "Needs info" },
  { value: "draft", label: "Draft" },
  { value: "rejected", label: "Rejected" },
];

export default async function PharmaciesAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string; seeded?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q || "").trim();
  const seededOnly = params.seeded === "1";
  const requestedStatus = seededOnly ? "" : params.status == null ? "review" : params.status.trim();
  const status = STATUS_TABS.some((tab) => tab.value === requestedStatus) ? requestedStatus : "review";

  const where = {
    ...(seededOnly
      ? { isSeeded: true }
      : status === "review"
        ? { status: { in: ["submitted", "under_review"] as PharmacyStatus[] } }
        : status
          ? { status: status as PharmacyStatus }
          : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { slug: { contains: q, mode: "insensitive" as const } },
            { city: { contains: q, mode: "insensitive" as const } },
            { county: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const total = await prismaUnscoped.pharmacy.count({ where }).catch(() => 0);
  const page = parsePageParam(params.page, total, PAGE_SIZE);
  const rows = await prismaUnscoped.pharmacy
    .findMany({
      where,
      orderBy: status === "review" ? [{ submittedAt: "asc" }, { createdAt: "asc" }] : [{ featured: "desc" }, { name: "asc" }],
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
    })
    .catch(() => []);

  const start = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
            Pharmacy directory
          </p>
          <h1 className="mt-1 text-[clamp(1.375rem,2.6vw,2rem)] font-bold tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)]">
            {seededOnly ? "Unclaimed directory listings" : status === "review" ? "Applications awaiting review" : "Pharmacies"}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
            {seededOnly
              ? "Starter pharmacy listings added for the Kenya directory. Remove or update them as real owners claim their stores."
              : "Review submitted pharmacy applications, verify licence evidence, and manage live pharmacies."}
          </p>
        </div>
        <div className="flex shrink-0 items-baseline gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 shadow-[var(--elev-1)]">
          <span className="text-xl font-bold tabular-nums text-[var(--text-primary)]">{total}</span>
          <span className="text-xs text-[var(--text-tertiary)]">matching</span>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--status-info)]/25 bg-[var(--status-info-soft)] px-4 py-3 text-sm text-[var(--status-info)]">
        <p>
          {seededOnly ? "Unclaimed listings appear normally in the public directory until replaced by verified owners." : "Need to manage unclaimed starter listings? Open the pharmacy directory view."}
        </p>
        <Link
          href={seededOnly ? "/platform/pharmacies" : "/platform/pharmacies?seeded=1"}
          className="inline-flex min-h-11 shrink-0 items-center font-semibold underline underline-offset-4 [@media(hover:hover)]:hover:opacity-80"
        >
          {seededOnly ? "Back to applications" : "Browse pharmacy directory"}
        </Link>
      </div>

      <form
        method="GET"
        className="grid gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--elev-1)] sm:grid-cols-[minmax(0,1fr)_14rem_auto] sm:items-center sm:p-4"
      >
        {seededOnly && <input type="hidden" name="seeded" value="1" />}
        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search name, town, county, or email…"
            aria-label="Search pharmacies"
            className="min-h-12 w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] pl-10 pr-4 text-base text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-tertiary)] focus-visible:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/20 md:min-h-11 md:text-sm"
          />
        </div>
        <select
          name="status"
          defaultValue={status}
          aria-label="Filter by status"
          className="min-h-12 w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 text-base text-[var(--text-primary)] outline-none transition focus-visible:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/20 md:min-h-11 md:text-sm"
        >
          {STATUS_TABS.map((tab) => (
            <option key={tab.value} value={tab.value}>
              {tab.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-semibold text-[var(--brand-on-primary)] transition [@media(hover:hover)]:hover:bg-[var(--brand-primary-hover)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:min-h-11"
        >
          Apply filters
        </button>
      </form>

      <div className="flex items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
        <p className="tabular-nums">{total ? `Showing ${start}–${end} of ${total}` : "No matching pharmacies"}</p>
        {(q || status || seededOnly) && (
          <Link
            href="/platform/pharmacies"
            className="inline-flex min-h-11 items-center font-semibold text-[var(--brand-primary)] underline-offset-4 [@media(hover:hover)]:hover:underline"
          >
            Clear filters
          </Link>
        )}
      </div>

      <div className="grid gap-2.5 lg:grid-cols-2">
        {rows.map((pharmacy) => (
          <Link
            key={pharmacy.id}
            href={`/platform/pharmacies/${pharmacy.id}`}
            className="group min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:border-[var(--brand-primary)]/40 hover:shadow-md active:translate-y-0 dark:border-white/10 dark:bg-white/[0.035] dark:shadow-none dark:hover:border-[var(--brand-primary)]/40 dark:hover:bg-white/[0.05] sm:p-4.5"
          >
            <div className="flex min-w-0 items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-[var(--text-primary)] dark:text-white">{pharmacy.name}</p>
                <p className="mt-1 break-all text-xs text-[var(--text-tertiary)] dark:text-[var(--text-tertiary)]">/p/{pharmacy.slug}</p>
              </div>
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface-subtle)] text-[#708078] transition group-hover:bg-[var(--brand-soft)] group-hover:text-[var(--brand-primary-hover)] dark:bg-white/5 dark:text-[var(--text-tertiary)] dark:group-hover:bg-[var(--brand-soft-strong)] dark:group-hover:text-[var(--brand-primary-hover)]">
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </span>
            </div>

            <div className="mt-3 flex min-w-0 items-center gap-1.5 text-xs text-[#66766d] dark:text-[var(--text-tertiary)]/60">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate">
                {[pharmacy.city, pharmacy.county].filter(Boolean).join(", ") || "No location recorded"}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-wide">
              <span className={`rounded-full border px-2.5 py-1 ${statusBadgeClass(pharmacy.status)}`}>
                {formatStatus(pharmacy.status)}
              </span>
              {pharmacy.listed && (
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-200">
                  Listed
                </span>
              )}
              {pharmacy.featured && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200">
                  Featured
                </span>
              )}
              {pharmacy.isSeeded && (
                <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-sky-800 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-200">
                  Seeded directory
                </span>
              )}
            </div>
          </Link>
        ))}

        {rows.length === 0 && (
          <div className="lg:col-span-2 rounded-2xl border border-dashed border-[var(--border-subtle)] bg-white px-4 py-12 text-center dark:border-white/15 dark:bg-white/[0.025]">
            <Store className="mx-auto h-6 w-6 text-[#839088] dark:text-[var(--text-tertiary)]" aria-hidden />
            <p className="mt-3 text-sm font-medium text-[#53645a] dark:text-[var(--text-tertiary)]/70">No tenants match this search.</p>
            <Link
              href="/platform/pharmacies"
              className="mt-3 inline-flex min-h-10 items-center rounded-xl px-3 text-xs font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-soft)] dark:text-[var(--brand-primary)] dark:hover:bg-[var(--brand-soft)]"
            >
              Reset filters
            </Link>
          </div>
        )}
      </div>

      <Pagination
        page={page}
        total={total}
        pageSize={PAGE_SIZE}
        basePath="/platform/pharmacies"
        queryParams={{ q: q || undefined, status: status || undefined }}
      />
    </div>
  );
}
