import "server-only";
import { getSessionUser } from "@/app/lib/auth";
import { getTenant } from "@/app/lib/tenant";
import { requireAdminPermission } from "@/app/lib/admin-authorize";
import type { Permission } from "@/app/lib/platform/permissions";

export type ActionState = {
  error?: string;
  success?: string;
  /** Set when the medication form must show a review screen before final commit (Phase 4.2). */
  needsConfirmation?: boolean;
  /** Validation result payload (pass/flag/fail checks) surfaced to the review UI. */
  validation?: Record<string, unknown>;
  /** Optional redirect target (used by AI/CSV import flows). */
  redirectTo?: string;
  /** Created/updated order id (counter sale → STK pay flow). */
  orderId?: string;
  /** Hint for client: start M-Pesa STK after create. */
  startStk?: boolean;
  /** Phone to prefill STK. */
  stkPhone?: string;
};

export async function staff(permission: Permission) {
  return requireAdminPermission(permission);
}

export async function activePharmacyId(user: { activePharmacyId: string | null }): Promise<string | null> {
  if (user.activePharmacyId) return user.activePharmacyId;
  const tenant = await getTenant().catch(() => ({ pharmacyId: null as string | null }));
  return tenant.pharmacyId;
}

