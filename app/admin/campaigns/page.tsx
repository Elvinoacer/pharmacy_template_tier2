import { getAdminPageUser as getSessionUser } from "@/app/lib/admin-authorize";
import Link from "next/link";
import { redirect } from "next/navigation";
import { } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { adminCreateCampaignAction, adminLaunchCampaignAction } from "@/app/actions/admin";
import { AdminPanel, AdminEmptyState } from "@/app/components/admin/AdminUI";
import { AdminShell } from "@/app/components/admin/AdminShell";
import CampaignForm from "@/app/components/admin/CampaignForm";
import { Pagination } from "@/app/components/Pagination";
import { parsePageParam } from "@/app/lib/pagination";
import { Megaphone, Rocket, Mail, MessageSquare, MessageCircle, Zap, Calendar, Users, Search, X } from "lucide-react";
import { formatDateTime } from "@/app/lib/time";
import type { Prisma } from "@/app/generated/prisma/client";

export const metadata = { title: "Campaigns" };

const PAGE_SIZE = 25;

const CHANNEL_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  email: Mail,
  sms: MessageSquare,
  whatsapp: MessageCircle,
  multi: Zap,
};

const STATUS_COLOR: Record<string, string> = {
  draft: "bg-slate-500/15 text-slate-600",
  scheduled: "bg-amber-500/15 text-amber-700",
  sending: "bg-blue-500/15 text-blue-700",
  sent: "bg-emerald-500/15 text-emerald-700",
  cancelled: "bg-rose-500/15 text-rose-600",
};

export default async function AdminCampaignsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const sp = await searchParams;

  const where: Prisma.CampaignWhereInput = sp.q
    ? {
        OR: [
          { name: { contains: sp.q, mode: "insensitive" } },
          { body: { contains: sp.q, mode: "insensitive" } },
          { description: { contains: sp.q, mode: "insensitive" } },
          { subject: { contains: sp.q, mode: "insensitive" } },
        ],
      }
    : {};

  const [total, statusGroups, segments] = await Promise.all([
    prisma.campaign.count({ where }),
    prisma.campaign.groupBy({ by: ["status"], _count: true }),
    prisma.segment.findMany({ orderBy: { name: "asc" } }),
  ]);

  const page = parsePageParam(sp.page, total, PAGE_SIZE);
  const campaigns = await prisma.campaign.findMany({
    where,
    include: { segment: true },
    orderBy: { createdAt: "desc" },
    take: PAGE_SIZE,
    skip: (page - 1) * PAGE_SIZE,
  });

  const stats = {
    total: statusGroups.reduce((s, g) => s + g._count, 0),
    drafts: statusGroups.find((g) => g.status === "draft")?._count ?? 0,
    scheduled: statusGroups.find((g) => g.status === "scheduled")?._count ?? 0,
    sent: statusGroups.find((g) => g.status === "sent")?._count ?? 0,
  };

  const queryParams: Record<string, string | undefined> = { q: sp.q };

  return (
    <AdminShell
      user={user}
      title="Campaigns"
      subtitle="Create outreach campaigns and review their audience, schedule, and progress."
    >
      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total", value: stats.total, color: "admin-text" },
          { label: "Drafts", value: stats.drafts, color: "text-slate-600" },
          { label: "Scheduled", value: stats.scheduled, color: "text-amber-700" },
          { label: "Sent", value: stats.sent, color: "text-emerald-700" },
        ].map((s) => (
          <div key={s.label} className="admin-stat p-4">
            <p className="text-xs font-semibold uppercase tracking-wide admin-muted">{s.label}</p>
            <p className={`mt-1 text-2xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AdminPanel title="Create campaign" description="Set up a new marketing campaign">
          <CampaignForm
            action={adminCreateCampaignAction}
            segments={segments.map((s) => ({ id: s.id, name: s.name }))}
          />
        </AdminPanel>

        <AdminPanel
          title="All campaigns"
          description={`${total} matching`}
        >
          <form className="mb-4 flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 admin-soft" />
              <input
                name="q"
                defaultValue={sp.q || ""}
                placeholder="Search campaigns…"
                className="w-full rounded-full border border-[var(--admin-border)] bg-[var(--admin-inset)] py-2 pl-9 pr-3 text-xs admin-text placeholder:admin-soft focus:border-[var(--admin-accent)] focus:outline-none"
              />
            </div>
            <button type="submit" className="btn-admin-sm">
              <Search className="h-3 w-3" /> Search
            </button>
            {sp.q && (
              <Link href="/admin/campaigns" className="btn-admin-sm !bg-[var(--admin-inset-2)]">
                <X className="h-3 w-3" /> Clear
              </Link>
            )}
          </form>

          {campaigns.length === 0 ? (
            <AdminEmptyState
              icon={Megaphone}
              title="No campaigns yet"
              description={sp.q ? "Try a different search term." : "Create your first campaign to start engaging customers."}
            />
          ) : (
            <ul className="space-y-3">
              {campaigns.map((c) => {
                const ChannelIcon = CHANNEL_ICON[c.channel] || Mail;
                const canLaunch = (c.status === "draft" || c.status === "scheduled") && user.role === "manager";
                const cStats = c.stats as { sent?: number; delivered?: number; failed?: number; opened?: number; clicked?: number } | null;
                return (
                  <li
                    key={c.id}
                    className="rounded-xl border border-[var(--admin-border)] bg-[var(--admin-inset)] p-4 transition hover:border-[var(--admin-border-2)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--admin-accent-soft)] admin-accent-text">
                            <ChannelIcon className="h-3.5 w-3.5" />
                          </span>
                          <p className="font-semibold admin-text">{c.name}</p>
                          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_COLOR[c.status]}`}>
                            {c.status}
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs admin-muted">
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-2.5 w-2.5" />
                            {c.segment?.name || "All customers"}
                          </span>
                          <span>·</span>
                          <span className="capitalize">{c.channel}</span>
                          {c.scheduledFor && (
                            <>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-2.5 w-2.5" />
                                {formatDateTime(c.scheduledFor)}
                              </span>
                            </>
                          )}
                        </div>
                        {c.description && (
                          <p className="mt-1 text-xs admin-muted">{c.description}</p>
                        )}
                        <p className="mt-1.5 line-clamp-2 text-xs admin-muted">{c.body}</p>
                        {cStats && (
                          <div className="mt-2 flex flex-wrap gap-2 text-xs">
                            {typeof cStats.sent === "number" && (
                              <span className="rounded bg-[var(--admin-inset)] px-1.5 py-0.5 admin-muted">Sent: {cStats.sent}</span>
                            )}
                            {typeof cStats.delivered === "number" && (
                              <span className="rounded bg-[var(--admin-inset)] px-1.5 py-0.5 admin-muted">Delivered: {cStats.delivered}</span>
                            )}
                            {typeof cStats.opened === "number" && (
                              <span className="rounded bg-[var(--admin-inset)] px-1.5 py-0.5 admin-muted">Opened: {cStats.opened}</span>
                            )}
                            {typeof cStats.clicked === "number" && (
                              <span className="rounded bg-[var(--admin-inset)] px-1.5 py-0.5 admin-muted">Clicked: {cStats.clicked}</span>
                            )}
                          </div>
                        )}
                      </div>
                      {canLaunch && (
                        <form action={adminLaunchCampaignAction}>
                          <input type="hidden" name="id" value={c.id} />
                          <button type="submit" className="btn-admin-sm">
                            <Rocket className="h-3 w-3" /> Launch
                          </button>
                        </form>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <Pagination
            page={page}
            total={total}
            pageSize={PAGE_SIZE}
            basePath="/admin/campaigns"
            queryParams={queryParams}
            variant="admin"
          />
        </AdminPanel>
      </div>
    </AdminShell>
  );
}
