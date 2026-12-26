import Link from "next/link";
import { AlertTriangle, ArrowRight, Clock3, Search } from "lucide-react";
import { prismaUnscoped } from "@/app/lib/db";
import type { PharmacyStatus } from "@/app/generated/prisma/client";
import {
  daysSince,
  formatStatus,
  priorityBadgeClass,
  priorityLabel,
  statusBadgeClass,
  verificationPriority,
} from "@/app/components/platform/status";

export const metadata = { title: "Applications" };
export const dynamic = "force-dynamic";

const STATUS_TABS = [
  { value: "", label: "Whole queue" },
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under review" },
  { value: "needs_info", label: "Needs info" },
  { value: "draft", label: "Drafts" },
] as const;

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const params = await searchParams;
  const status = (params.status || "").trim();
  const q = (params.q || "").trim();

  const where = {
    ...(status
      ? { status: status as PharmacyStatus }
      : {
          status: {
            in: ["submitted", "under_review", "needs_info", "draft"] as PharmacyStatus[],
          },
        }),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { slug: { contains: q, mode: "insensitive" as const } },
            { licenseNumber: { contains: q, mode: "insensitive" as const } },
            { city: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const rows = await prismaUnscoped.pharmacy
    .findMany({
      where,
      orderBy: [{ submittedAt: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        city: true,
        licenseNumber: true,
        submittedAt: true,
        createdAt: true,
        latitude: true,
        longitude: true,
      },
    })
    .catch(() => []);

  const sorted = [...rows].sort((a, b) => {
    const pa = verificationPriority(a.status, a.submittedAt, a.createdAt);
    const pb = verificationPriority(b.status, b.submittedAt, b.createdAt);
    const rank = { critical: 0, high: 1, normal: 2, low: 3 } as const;
    return rank[pa] - rank[pb];
  });

  const criticalCount = sorted.filter(
    (p) => verificationPriority(p.status, p.submittedAt, p.createdAt) === "critical",
  ).length;
  const highCount = sorted.filter(
    (p) => verificationPriority(p.status, p.submittedAt, p.createdAt) === "high",
  ).length;

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-5 shadow-[var(--elev-1)] sm:px-6 sm:py-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
              Verification
            </p>
            <h1 className="mt-1 text-[clamp(1.375rem,2.8vw,2rem)] font-bold tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)]">
              Application queue
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
              Work the highest-priority submissions first, then verify licence, location pin and contact details before approval.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:justify-end">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 text-center">
              <p className="text-lg font-bold tabular-nums text-[var(--text-primary)]">
                {sorted.length}
              </p>
              <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
                Queue
              </p>
            </div>
            <div className="rounded-xl border border-[var(--status-warning)]/25 bg-[var(--status-warning-soft)] px-3.5 py-2.5 text-center">
              <p className="text-lg font-bold tabular-nums text-[var(--status-warning)]">
                {highCount}
              </p>
              <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[var(--status-warning)]">
                High
              </p>
            </div>
            <div className="rounded-xl border border-[var(--status-danger)]/25 bg-[var(--status-danger-soft)] px-3.5 py-2.5 text-center">
              <p className="text-lg font-bold tabular-nums text-[var(--status-danger)]">
                {criticalCount}
              </p>
              <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[var(--status-danger)]">
                Urgent
              </p>
            </div>
          </div>
        </div>
      </header>

      <section
        aria-label="Application filters"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--elev-1)] sm:p-4"
      >
        <div className="-mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex w-max min-w-full gap-1.5">
            {STATUS_TABS.map((tab) => {
              const href = tab.value
                ? `/platform/applications?status=${tab.value}`
                : "/platform/applications";
              const active = status === tab.value;
              return (
                <Link
                  key={tab.value}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-11 shrink-0 items-center rounded-xl border px-3.5 py-2 text-xs font-semibold transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                    active
                      ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                      : "border-transparent bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] [@media(hover:hover)]:hover:border-[var(--border-strong)] [@media(hover:hover)]:hover:text-[var(--text-primary)]"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>

        <form method="GET" className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
          {status && <input type="hidden" name="status" value={status} />}
          <div className="relative min-w-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search pharmacy, licence or city…"
              aria-label="Search applications"
              className="min-h-12 w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] pl-9 pr-3 text-base text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-tertiary)] focus-visible:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/20 md:min-h-11 md:text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-semibold text-[var(--brand-on-primary)] transition active:scale-[0.98] [@media(hover:hover)]:hover:bg-[var(--brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:min-h-11"
          >
            Search queue
          </button>
        </form>
      </section>

      <section aria-label="Application results" className="space-y-2.5">
        {sorted.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[var(--border-control)] bg-[var(--bg-surface-subtle)] px-5 py-12 text-center sm:px-6 sm:py-14">
            <p className="text-sm font-semibold text-[var(--text-primary)]">Queue is clear</p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              No applications match the current filter.
            </p>
          </div>
        )}

        {sorted.map((p) => {
          const age = daysSince(p.submittedAt ?? p.createdAt);
          const priority = verificationPriority(p.status, p.submittedAt, p.createdAt);
          const hasPin = p.latitude != null && p.longitude != null;
          return (
            <Link
              key={p.id}
              href={`/platform/pharmacies/${p.id}`}
              className={`group block rounded-2xl border p-4 shadow-sm shadow-black/[0.02] transition duration-200 active:scale-[0.995] hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] dark:shadow-none dark:focus-visible:ring-[var(--brand-primary)] sm:p-5 ${
                priority === "critical"
                  ? "border-rose-200 bg-rose-50/65 hover:border-rose-300 dark:border-rose-400/30 dark:bg-rose-500/10 dark:hover:bg-rose-500/15"
                  : priority === "high"
                    ? "border-amber-200 bg-amber-50/60 hover:border-amber-300 dark:border-amber-400/25 dark:bg-amber-500/[0.07] dark:hover:bg-amber-500/10"
                    : "border-[var(--border-subtle)] bg-white hover:border-[var(--brand-primary)]/40 hover:bg-[var(--bg-surface-subtle)] dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-[var(--brand-primary)]/40 dark:hover:bg-white/[0.055]"
              }`}
            >
              <div className="flex min-w-0 items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="min-w-0 truncate text-base font-semibold text-[var(--text-primary)] dark:text-white">
                      {p.name}
                    </p>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${priorityBadgeClass(priority)}`}
                    >
                      {priorityLabel(priority)}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-[#6d7d75] dark:text-[var(--text-tertiary)]/60">
                    /p/{p.slug}
                    {p.city ? ` · ${p.city}` : ""}
                  </p>
                </div>
                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-tertiary)] transition group-hover:translate-x-0.5 group-hover:text-[var(--brand-primary-hover)] dark:text-[var(--brand-primary)] dark:group-hover:text-[var(--brand-primary-hover)]" aria-hidden />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                <span className={`w-fit rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${statusBadgeClass(p.status)}`}>
                  {formatStatus(p.status)}
                </span>
                <span className="text-right text-xs font-medium tabular-nums text-[#63736b] dark:text-[var(--text-tertiary)]/60 sm:text-left">
                  {age == null ? "Date unavailable" : age === 0 ? "Submitted today" : `${age}d waiting`}
                </span>
                <span className={`text-xs ${p.licenseNumber ? "text-[#53645c] dark:text-[var(--text-tertiary)]/65" : "font-medium text-amber-700 dark:text-amber-200"}`}>
                  {p.licenseNumber ? `Licence ${p.licenseNumber}` : "Licence missing"}
                </span>
                <span className={`text-right text-xs sm:text-left ${hasPin ? "text-[#53645c] dark:text-[var(--text-tertiary)]/65" : "font-medium text-amber-700 dark:text-amber-200"}`}>
                  {hasPin ? "Location pinned" : "Pin missing"}
                </span>
              </div>

              {(priority === "critical" || priority === "high") && (
                <div className="mt-3 flex items-center gap-2 border-t border-current/10 pt-3 text-xs font-medium text-[#56665f] dark:text-[var(--text-tertiary)]/70">
                  {priority === "critical" ? (
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-300" aria-hidden />
                  ) : (
                    <Clock3 className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden />
                  )}
                  Prioritise this review before lower-risk submissions.
                </div>
              )}
            </Link>
          );
        })}
      </section>
    </div>
  );
}
