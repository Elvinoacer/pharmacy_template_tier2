import { getAdminPageUser as getSessionUser } from "@/app/lib/admin-authorize";
import { } from "@/app/lib/auth";
import { getAdminAnalytics } from "@/app/lib/services/crm";
import { getInventoryHealth } from "@/app/lib/services/stock";
import { refillStatusMeta } from "@/app/lib/types";
import { AdminCard, AdminPanel, AdminEmptyState } from "@/app/components/admin/AdminUI";
import { AdminToday } from "@/app/components/admin/AdminToday";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { redirect } from "next/navigation";
import {
  Users,
  Pill,
  MessageSquare,
  Mail,
  Brain,
  Megaphone,
  Star,
  TrendingUp,
  ArrowRight,
  Activity,
  Clock,
  Package,
  AlertTriangle,
  PackageX,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { canAccessAdminPath } from "@/app/lib/platform/admin-access";
import { AdminDashboardReports } from "@/app/components/admin/AdminDashboardReports";
import { getAdminQueueCounts } from "@/app/lib/services/admin-dashboard";

export const metadata = { title: "Pharmacy workspace" };

export default async function AdminDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [a, inv] = await Promise.all([
    getAdminQueueCounts(user),
    getInventoryHealth({ expiryDays: 30, salesLookbackDays: 30 }),
  ]);
  return (
    <AdminShell
      user={user}
      title="Today’s workspace"
      subtitle="Start with open requests, patient follow-ups, and stock that needs attention."
      actions={
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/inventory" className="btn-admin">
            <Package className="h-4 w-4" /> Inventory
          </Link>
          {canAccessAdminPath(user, "/admin/refills") && <Link href="/admin/refills" className="btn-admin">
            <Pill className="h-4 w-4" /> Refill queue
          </Link>}
        </div>
      }
    >
      <AdminToday user={user} refills={a.activeRefills} enquiries={a.openEnquiries} escalations={a.aiEscalations} />
      <h2 className="mb-4 text-lg font-semibold admin-text">Stock to check</h2>
      {/* Inventory health strip */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/admin/inventory#low" className="block">
          <AdminCard
            label="Low stock"
            value={inv.counts.lowStock}
            hint="At or below threshold"
            icon={AlertTriangle}
            accent={inv.counts.lowStock > 0 ? "danger" : "neutral"}
          />
        </Link>
        <Link href="/admin/inventory#out" className="block">
          <AdminCard
            label="Out of stock"
            value={inv.counts.outOfStock}
            hint={`${inv.counts.totalActive} active medicines`}
            icon={PackageX}
            accent={inv.counts.outOfStock > 0 ? "danger" : "neutral"}
          />
        </Link>
        <Link href="/admin/inventory#expiry" className="block">
          <AdminCard
            label="Expiring within 30 days"
            value={inv.counts.expiringLots}
            hint={`${inv.counts.expiredLots} expired lots`}
            icon={Clock}
            accent={
              inv.counts.expiredLots > 0 || inv.counts.expiringLots > 0 ? "danger" : "neutral"
            }
          />
        </Link>
        <Link href="/admin/inventory#reorder" className="block">
          <AdminCard
            label="Reorder now"
            value={inv.counts.reorder}
            hint="Based on sales and stock levels"
            icon={Truck}
            accent={inv.counts.reorder > 0 ? "accent" : "neutral"}
          />
        </Link>
      </div>

      {canAccessAdminPath(user, "/admin/analytics") && <AdminDashboardReports user={user} />}
    </AdminShell>
  );
}
