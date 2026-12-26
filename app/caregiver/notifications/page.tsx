import { redirect } from "next/navigation";
import { getSessionUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { CaregiverShell } from "@/app/components/caregiver/CaregiverShell";
import { getActiveCaregiverLinks } from "@/app/lib/services/caregiver-permissions";
import { formatDateTime, formatTimeAgo } from "@/app/lib/time";
import { Bell } from "lucide-react";

export const metadata = { title: "Notifications" };

export default async function CaregiverNotificationsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/caregiver/notifications");

  const links = await getActiveCaregiverLinks(user.id);

  // Only include patients for whom the caregiver can receive pickup notifications.
  const eligibleLinks = links.filter((l) => l.canReceivePickupNotifications);
  const customerIds = eligibleLinks.map((l) => l.customerId);

  const notifications = customerIds.length
    ? await prisma.notification.findMany({
        where: {
          customerId: { in: customerIds },
          deletedAt: null,
          type: { in: ["refill", "pickup", "reminder"] },
        },
        include: { customer: { select: { fullName: true } } },
        orderBy: { createdAt: "desc" },
        take: 100,
      })
    : [];

  return (
    <CaregiverShell
      user={user}
      title="Notifications"
      subtitle="Pickup, refill, and reminder notifications for patients who granted you pickup notification permission."
    >
      {notifications.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 text-center sm:p-8">
          <Bell className="mx-auto h-10 w-10 text-[var(--text-tertiary)]" />
          <p className="mt-3 font-semibold text-[var(--text-primary)]">No notifications yet</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {eligibleLinks.length === 0
              ? "No patients have granted you pickup notification permission yet."
              : "Pickup and refill notifications will appear here as soon as they are sent."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-xl border px-4 py-3.5 sm:px-5 sm:py-4 ${
                n.type === "pickup"
                  ? "border-[var(--status-success)]/30 bg-[var(--status-success-soft)]"
                  : n.type === "reminder"
                    ? "border-blue-200 bg-blue-50"
                    : "border-[var(--border-subtle)] bg-white"
              }`}
            >
              <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{n.title}</p>
                  {n.body && <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{n.body}</p>}
                  <p className="mt-1 text-sm text-[var(--text-tertiary)]">
                    {n.customer?.fullName} · {formatDateTime(n.createdAt)} · {formatTimeAgo(n.createdAt)}
                  </p>
                </div>
                {n.type === "pickup" && (
                  <span className="self-start rounded-full bg-[var(--status-success-soft)] px-2.5 py-1 text-sm font-semibold text-[var(--status-success)]">
                    Pickup
                  </span>
                )}
                {n.type === "reminder" && (
                  <span className="self-start rounded-full bg-blue-100 px-2.5 py-1 text-sm font-semibold text-blue-700">
                    Reminder
                  </span>
                )}
                {n.type === "refill" && (
                  <span className="self-start rounded-full bg-[var(--brand-soft)] px-2.5 py-1 text-sm font-semibold text-[var(--brand-primary)]">
                    Refill
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </CaregiverShell>
  );
}
