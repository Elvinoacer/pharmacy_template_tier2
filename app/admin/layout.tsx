import "./admin.css";
import "./admin-route-ux.css";
import "../workspace-compat.css";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { getSessionUser } from "@/app/lib/auth";
import { prismaUnscoped } from "@/app/lib/db";
import { exitImpersonationAction } from "@/app/actions/platform";
import { canAccessAdminPath } from "@/app/lib/platform/admin-access";
import { getPharmacyWorkspaceAccess } from "@/app/lib/platform/tenant-access";
import { AlertTriangle } from "lucide-react";
import { AdminRouteUxBoundary } from "./AdminRouteUxBoundary";
import MfaEnrollForm from "@/app/platform/_components/MfaEnrollForm";
import { startMfaEnrollmentAction } from "@/app/actions/mfa";

export const dynamic = "force-dynamic";

function isNextControlFlowError(err: unknown): boolean {
  if (isRedirectError(err)) return true;
  const digest = (err as { digest?: string } | null)?.digest;
  return digest === "DYNAMIC_SERVER_USAGE";
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let user: Awaited<ReturnType<typeof getSessionUser>>;
  try {
    user = await getSessionUser();
  } catch (err) {
    if (isNextControlFlowError(err)) throw err;
    console.error("[admin/layout] Failed to resolve session user:", err);
    redirect("/login?next=/admin");
  }
  if (!user) redirect("/login?next=/admin");
  if (user.platformAdmin && (!user.twoFactorEnabled || !user.mfaVerifiedAt)) redirect("/platform/security?mfa=required");

  if (user.twoFactorEnabled && !user.mfaVerifiedAt) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-canvas)] p-4 text-[var(--text-primary)]">
        <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-2)] sm:p-6">
          <div className="mb-4">
            <span className="inline-flex rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--brand-primary)]">
              Two-factor authentication
            </span>
            <h1 className="mt-2.5 text-xl font-bold text-[var(--text-primary)]">Verify your sign-in</h1>
            <p className="mt-1 text-sm leading-5 text-[var(--text-secondary)]">
              Staff access to this pharmacy workspace requires two-factor authentication.
            </p>
            <p className="mt-1.5 break-all text-xs font-medium text-[var(--brand-primary)]">{user.email}</p>
          </div>
          <MfaEnrollForm
            startAction={startMfaEnrollmentAction}
            enabled={true}
            continueHref="/admin"
            continueLabel="Continue to admin workspace"
          />
        </div>
      </div>
    );
  }

  if (user.memberships.length === 0 && !user.platformAdmin) {
    if (user.role === "caregiver") redirect("/caregiver");
    if (user.role === "customer") redirect("/portal");
    redirect("/onboard");
  }

  const requestHeaders = await headers();
  const pathname = requestHeaders.get("x-pathname") || "/admin";
  if (!canAccessAdminPath(user, pathname)) {
    redirect("/admin");
  }

  // Account suspension is a workspace boundary. Keep authentication intact so
  // the owner can recover billing, but never render the operational admin shell
  // for a paused tenant. Staff get a dedicated explanation instead of a broken
  // dashboard; users with several pharmacies can still switch workspaces.
  if (!user.platformAdmin && user.activePharmacyId) {
    const access = await getPharmacyWorkspaceAccess(user.activePharmacyId);
    const isRecoverySurface =
      pathname.startsWith("/admin/access-paused") || pathname.startsWith("/admin/billing");
    const isTenantPicker = pathname.startsWith("/admin/select");

    if (access.blocksOperations && !isRecoverySurface && !isTenantPicker) {
      const membership = user.memberships.find(
        (candidate) => candidate.pharmacyId === user.activePharmacyId && candidate.status === "active",
      );
      const isOwner = membership?.role === "owner" || access.pharmacy?.ownerUserId === user.id;

      if (access.mode === "billing_suspended" && isOwner) {
        redirect("/admin/billing?state=suspended");
      }
      redirect("/admin/access-paused");
    }

    // A newly verified, operable pharmacy stays inside guided setup until the
    // owner finishes it. Paused tenants are handled by the recovery guard above.
    if (!access.blocksOperations && !pathname.startsWith("/admin/setup") && !pathname.startsWith("/admin/billing")) {
      const activePharmacy = access.pharmacy;
      if (
        activePharmacy?.verifiedAt &&
        ["approved", "active"].includes(activePharmacy.status) &&
        !activePharmacy.setupCompletedAt
      ) {
        redirect("/admin/setup");
      }
    }
  }

  // Impersonation banner — platform admin viewing a tenant via support view.
  let impersonatedName: string | null = null;
  try {
    const jar = await cookies();
    const marker = jar.get("afyvia_impersonation")?.value;
    if (marker && user.platformAdmin) {
      const row = await prismaUnscoped.pharmacy.findUnique({
        where: { id: marker },
        select: { name: true },
      });
      impersonatedName = row?.name ?? null;
    }
  } catch {
    // ignore
  }

  return (
    <>
      {impersonatedName && (
        <div
          className="flex flex-col items-stretch justify-between gap-3 border-b border-[var(--status-warning)]/30 bg-[var(--status-warning-soft)] px-4 py-3 text-sm text-[var(--status-warning)] sm:flex-row sm:items-center"
          role="status"
        >
          <p className="flex min-w-0 items-start gap-2 sm:items-center">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
            <span>
              <strong>Support view:</strong> you are working inside <strong>{impersonatedName}</strong>
              . Mutations require an act-as-tenant session.
            </span>
          </p>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
            <Link
              href="/platform/pharmacies"
              className="inline-flex min-h-11 items-center px-2 text-sm font-semibold underline underline-offset-4 [@media(hover:hover)]:hover:opacity-80"
            >
              Tenant console
            </Link>
            <form action={exitImpersonationAction}>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center rounded-full border border-[var(--status-warning)]/35 bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--status-warning)] [@media(hover:hover)]:hover:opacity-90"
              >
                Exit support view
              </button>
            </form>
          </div>
        </div>
      )}
      <AdminRouteUxBoundary>{children}</AdminRouteUxBoundary>
    </>
  );
}
