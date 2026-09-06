import "server-only";
import { prisma } from "@/app/lib/db";
import type { SessionUser } from "@/app/lib/types";
import { canAccessAdminPath } from "@/app/lib/platform/admin-access";

/** Fetch only the queues the current membership can actually work on. */
export async function getAdminQueueCounts(user: SessionUser) {
  const [activeRefills, openEnquiries, aiEscalations] = await Promise.all([
    canAccessAdminPath(user, "/admin/refills") ? prisma.refillRequest.count({
      where: { status: { in: ["submitted", "under_review", "approved", "preparing", "ready_for_pickup"] } },
    }) : 0,
    canAccessAdminPath(user, "/admin/enquiries") ? prisma.enquiry.count({ where: { status: { in: ["new", "in_progress"] } } }) : 0,
    canAccessAdminPath(user, "/admin/ai") ? prisma.aiConversation.count({ where: { escalated: true } }) : 0,
  ]);
  return { activeRefills, openEnquiries, aiEscalations };
}
