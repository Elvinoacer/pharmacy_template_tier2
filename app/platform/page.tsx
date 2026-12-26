import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Clock3,
  ShoppingBag,
  Users,
} from "lucide-react";
import { prismaUnscoped } from "@/app/lib/db";
import {
  daysSince,
  formatStatus,
  priorityBadgeClass,
  priorityLabel,
  statusBadgeClass,
  verificationPriority,
} from "@/app/components/platform/status";

export const metadata = { title: "Network overview" };

function kes(n: number): string {
  return `KES ${Math.round(n).toLocaleString("en-KE")}`;
}

const cardLinkClass =
  "group block rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] transition-[border-color] duration-150 afyvia-hover-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] sm:p-5";

const panelClass =
  "rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)]";

export default async function PlatformHomePage() {
  const since = new Date();
  since.setDate(since.getDate() - 30);

  let pharmacies = 0,
    pending = 0,
    live = 0,
    users = 0,
    orders30d = 0,
    refills30d = 0,
    gmv30d = 0;

  let queue: Array<{
    id: string;
    name: string;
    status: string;
    city: string | null;
    submittedAt: Date | null;
    createdAt: Date;
  }> = [];

  let topTenants: Array<{
    id: string;
    name: string;
    status: string;
    orderCount: number;
    revenue: number;
  }> = [];

  try {
    [pharmacies, pending, live, users, queue] = await Promise.all([
      prismaUnscoped.pharmacy.count(),
      prismaUnscoped.pharmacy.count({
        where: { status: { in: ["submitted", "under_review", "needs_info"] } },
      }),
      prismaUnscoped.pharmacy.count({ where: { status: "active", listed: true } }),
      prismaUnscoped.user.count(),
      prismaUnscoped.pharmacy.findMany({
        where: { status: { in: ["submitted", "under_review", "needs_info"] } },
        orderBy: [{ submittedAt: "asc" }, { createdAt: "asc" }],
        take: 8,
        select: {
          id: true,
          name: true,
          status: true,
          city: true,
          submittedAt: true,
          createdAt: true,
        },
      }),
    ]);

    const [orderAgg, refillAgg, payAgg, perTenant] = await Promise.all([
      prismaUnscoped.order.count({
        where: { createdAt: { gte: since }, status: { not: "cancelled" } },
      }),
      prismaUnscoped.refillRequest.count({
        where: { createdAt: { gte: since }, status: { not: "cancelled" } },
      }),
      prismaUnscoped.payment.aggregate({
        where: { status: "completed", createdAt: { gte: since } },
        _sum: { amount: true },
      }),
      prismaUnscoped.pharmacy.findMany({
        where: { status: "active" },
        select: {
          id: true,
          name: true,
          status: true,
          orders: {
            where: { createdAt: { gte: since }, status: { not: "cancelled" } },
            select: { id: true, netTotal: true },
          },
        },
      }),
    ]);

    orders30d = orderAgg;
    refills30d = refillAgg;
    gmv30d = Number(payAgg._sum.amount ?? 0);
    topTenants = perTenant
      .map((tenant) => ({
        id: tenant.id,
        name: tenant.name,
        status: tenant.status,
        orderCount: tenant.orders.length,
        revenue: tenant.orders.reduce((sum, order) => sum + Number(order.netTotal ?? 0), 0),
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  } catch {}

  const attention = [...queue].sort((a, b) => {
    const pa = verificationPriority(a.status, a.submittedAt, a.createdAt);
    const pb = verificationPriority(b.status, b.submittedAt, b.createdAt);
    const rank = { critical: 0, high: 1, normal: 2, low: 3 } as const;
    return rank[pa] - rank[pb];
  });

  const stats = [
    {
      label: "Pharmacies",
      value: pharmacies,
      detail: "Total pharmacy accounts",
      href: "/platform/pharmacies",
      icon: Building2,
    },
    {
      label: "Needs review",
      value: pending,
      detail: "Applications awaiting review",
      href: "/platform/applications",
      icon: Clock3,
      highlight: pending > 0,
    },
    {
      label: "Live pharmacies",
      value: live,
      detail: "Visible in the directory",
      href: "/platform/pharmacies?status=active",
      icon: ShoppingBag,
    },
    {
      label: "User accounts",
      value: users,
      detail: "Across the whole network",
      href: "/platform/users",
      icon: Users,
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <section
        aria-labelledby="platform-overview-title"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-5 shadow-[var(--elev-1)] sm:px-6 sm:py-6"
      >
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
          Platform overview
        </p>
        <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <h1
              id="platform-overview-title"
              className="text-[clamp(1.5rem,3vw,2.125rem)] font-bold tracking-[-0.025em] leading-[1.15] text-[var(--text-primary)]"
            >
              Network overview
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
              Pending applications, live volume, and network ops.
            </p>
          </div>
          <Link
            href="/platform/applications"
            className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] transition [@media(hover:hover)]:hover:bg-[var(--brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] sm:min-h-11 sm:w-auto"
          >
            Open review queue <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      <section aria-labelledby="network-statistics-title">
        <h2 id="network-statistics-title" className="sr-only">
          Network statistics
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            const highlighted = "highlight" in stat && stat.highlight;
            return (
              <Link
                key={stat.label}
                href={stat.href}
                className={`${cardLinkClass} ${
                  highlighted
                    ? "border-[var(--status-warning)]/35 bg-[var(--status-warning-soft)]"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2 sm:gap-3">
                  <div className="min-w-0">
                    <p className={`text-xs font-semibold uppercase tracking-[0.04em] ${highlighted ? "text-[var(--status-warning)]" : "text-[var(--text-tertiary)]"}`}>
                      {stat.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--text-primary)] sm:text-3xl">
                      {stat.value.toLocaleString("en-KE")}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-xl border p-2 ${highlighted ? "border-[var(--status-warning)]/25 bg-[var(--bg-surface)] text-[var(--status-warning)]" : "border-[var(--border-subtle)] bg-[var(--brand-soft)] text-[var(--brand-primary)]"}`}>
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />
                  </span>
                </div>
                <p className={`mt-2 text-xs leading-4 ${highlighted ? "text-[var(--status-warning)]" : "text-[var(--text-secondary)]"}`}>
                  {stat.detail}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="attention-title" className={`overflow-hidden ${panelClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <h2 id="attention-title" className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)] sm:text-lg">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--status-warning)] sm:h-5 sm:w-5" aria-hidden />
              Awaiting review
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Oldest submissions first
            </p>
          </div>
          <Link
            href="/platform/applications"
            className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 transition [@media(hover:hover)]:hover:bg-[var(--brand-soft)] [@media(hover:hover)]:hover:underline"
          >
            Full queue
          </Link>
        </div>

        {attention.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-[var(--text-secondary)] sm:px-5 sm:py-10">
            No applications waiting. Queue is clear.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)]">
            {attention.map((item) => {
              const priority = verificationPriority(item.status, item.submittedAt, item.createdAt);
              const age = daysSince(item.submittedAt ?? item.createdAt);
              return (
                <li key={item.id}>
                  <Link
                    href={`/platform/pharmacies/${item.id}`}
                    className="flex min-h-[4rem] flex-col gap-2 px-4 py-3.5 transition active:bg-[var(--brand-soft)] [@media(hover:hover)]:hover:bg-[var(--bg-surface-subtle)] focus:outline-none focus-visible:bg-[var(--brand-soft)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-primary)] sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{item.name}</p>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${priorityBadgeClass(priority)}`}>
                          {priorityLabel(priority)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {item.city || "Location not set"}
                        {age != null ? ` · ${age === 0 ? "today" : `${age}d waiting`}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 sm:justify-end">
                      <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase ${statusBadgeClass(item.status)}`}>
                        {formatStatus(item.status)}
                      </span>
                      <ArrowRight className="h-4 w-4 text-[var(--text-tertiary)]" aria-hidden />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.35fr_.65fr]" aria-label="Network activity and quick actions">
        <div className={`${panelClass} p-4 sm:p-5 md:p-6`}>
          <h2 className="text-base font-semibold text-[var(--text-primary)] sm:text-lg">Network activity</h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Last 30 days</p>
          <div className="mt-4 grid gap-2.5 sm:mt-6 sm:grid-cols-3 sm:gap-3">
            {[
              { label: "Orders", value: orders30d.toLocaleString("en-KE") },
              { label: "Refill requests", value: refills30d.toLocaleString("en-KE") },
              { label: "Collected online", value: kes(gmv30d) },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 sm:p-4">
                <p className="text-xs font-medium text-[var(--text-secondary)]">{item.label}</p>
                <p className="mt-1.5 text-lg font-semibold tabular-nums text-[var(--text-primary)] sm:mt-2 sm:text-xl">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className={`${panelClass} p-4 sm:p-5 md:p-6`}>
          <h2 className="text-base font-semibold text-[var(--text-primary)] sm:text-lg">Quick actions</h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Common tasks</p>
          <nav aria-label="Quick actions" className="mt-3 grid gap-1.5 sm:mt-4 sm:gap-2">
            {[
              ["Review applications", "/platform/applications"],
              ["Manage pharmacies", "/platform/pharmacies"],
              ["Manage users", "/platform/users"],
              ["View audit trail", "/platform/audit"],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="flex min-h-11 items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] transition active:scale-[0.98] [@media(hover:hover)]:hover:border-[var(--border-strong)] [@media(hover:hover)]:hover:bg-[var(--brand-soft)] [@media(hover:hover)]:hover:text-[var(--brand-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                {label}
                <ArrowRight className="h-4 w-4 text-[var(--text-tertiary)]" aria-hidden />
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className={`overflow-hidden ${panelClass}`}>
        <div className="border-b border-[var(--border-subtle)] px-4 py-3.5 sm:px-5 sm:py-4">
          <h2 className="font-semibold text-[var(--text-primary)]">Top tenants</h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">By 30-day order value</p>
        </div>
        {topTenants.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-[var(--text-secondary)] sm:px-5 sm:py-10">
            No completed activity yet.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {topTenants.map((tenant, index) => (
              <Link
                key={tenant.id}
                href={`/platform/pharmacies/${tenant.id}`}
                className="flex min-h-[3.75rem] flex-wrap items-center gap-3 px-4 py-3 transition active:bg-[var(--brand-soft)] [@media(hover:hover)]:hover:bg-[var(--bg-surface-subtle)] focus:outline-none focus-visible:bg-[var(--brand-soft)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-primary)] sm:min-h-16 sm:flex-nowrap sm:px-5 sm:py-3.5"
              >
                <span aria-label={`Rank ${index + 1}`} className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[var(--border-subtle)] bg-[var(--brand-soft)] text-xs font-semibold tabular-nums text-[var(--brand-primary)]">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">{tenant.name}</p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{tenant.orderCount} orders</p>
                </div>
                <p className="ml-10 text-sm font-semibold tabular-nums text-[var(--text-primary)] sm:ml-0">{kes(tenant.revenue)}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
