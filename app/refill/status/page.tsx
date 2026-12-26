import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, CheckCircle2, Clock3, FileText, Package, PhoneCall, ShieldCheck, XCircle } from "lucide-react";
import { AtmosphericCanvas } from "@/app/components/motion";
import { prisma } from "@/app/lib/db";
import { withPharmacy } from "@/app/lib/tenant-context";
import { verifyRefillTrackingToken } from "@/app/lib/refill-tracking";
import { refillStatusMeta } from "@/app/lib/types";

export const metadata: Metadata = {
  title: "Refill status",
  robots: { index: false, follow: false },
};

function reference(id: string) {
  return `RF-${id.replaceAll("-", "").slice(0, 10).toUpperCase()}`;
}

function refillStatusIcon(status: string) {
  switch (status) {
    case "under_review":
      return Clock3;
    case "approved":
      return ShieldCheck;
    case "preparing":
      return Package;
    case "ready_for_pickup":
      return CheckCircle2;
    case "collected":
      return BadgeCheck;
    case "cancelled":
      return XCircle;
    case "submitted":
    default:
      return FileText;
  }
}

export default async function RefillStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  const claims = verifyRefillTrackingToken(token);

  if (!claims) {
    return (
      <main className="relative isolate mx-auto w-full max-w-2xl overflow-clip px-4 py-6 sm:px-6 sm:py-10">
        <AtmosphericCanvas variant="subtle" />
        <div className="relative z-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-8">
          <ShieldCheck className="h-9 w-9 text-[var(--text-tertiary)]" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-bold text-[var(--text-primary)]">This tracking link is invalid or expired</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
            For privacy, guest refill tracking links expire automatically. Contact the pharmacy or sign in to view refills linked to your account.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link href="/login" className="btn-primary min-h-10 px-4 text-sm sm:min-h-11 sm:px-5">Sign in</Link>
            <Link href="/pharmacies" className="btn-ghost min-h-10 w-auto px-4 text-sm sm:min-h-11 sm:px-5">Find a pharmacy</Link>
          </div>
        </div>
      </main>
    );
  }

  const result = await withPharmacy(claims.pharmacyId, async () => {
    const [refill, pharmacy] = await Promise.all([
      prisma.refillRequest.findFirst({
        where: { id: claims.refillId, pharmacyId: claims.pharmacyId },
        select: {
          id: true,
          medicineName: true,
          status: true,
          pickupPreference: true,
          preferredDate: true,
          createdAt: true,
          statusUpdatedAt: true,
        },
      }),
      prisma.pharmacy.findUnique({
        where: { id: claims.pharmacyId },
        select: { name: true, slug: true },
      }),
    ]);
    return { refill, pharmacy };
  });

  if (!result.refill) {
    return (
      <main className="relative isolate mx-auto w-full max-w-2xl overflow-clip px-4 py-6 sm:px-6 sm:py-10">
        <AtmosphericCanvas variant="subtle" />
        <div className="relative z-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-8">
          <FileText className="h-9 w-9 text-[var(--text-tertiary)]" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-bold text-[var(--text-primary)]">Refill request unavailable</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
            This request may have been removed under the pharmacy&apos;s retention policy. Contact the pharmacy if you still need help.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link href="/refill" className="btn-primary min-h-10 px-4 text-sm sm:min-h-11 sm:px-5">Start a new refill</Link>
            <Link href="/pharmacies" className="btn-ghost min-h-10 w-auto px-4 text-sm sm:min-h-11 sm:px-5">Find a pharmacy</Link>
          </div>
        </div>
      </main>
    );
  }

  const refill = result.refill;
  const meta = refillStatusMeta(refill.status);
  const StatusIcon = refillStatusIcon(refill.status);
  const pharmacyHref = result.pharmacy?.slug ? `/p/${result.pharmacy.slug}` : "/pharmacies";

  return (
    <main className="relative isolate mx-auto w-full max-w-2xl overflow-clip px-4 py-6 sm:px-6 sm:py-10">
      <AtmosphericCanvas variant="subtle" />
      <div className="relative z-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-8">
        <div className="flex items-start gap-4">
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl sm:h-12 sm:w-12 ${meta.color}`}>
            <StatusIcon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="clinical-num text-sm font-semibold text-[var(--brand-primary)]">{reference(refill.id)}</p>
            <h1 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">Refill status</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{result.pharmacy?.name || "Your pharmacy"}</p>
          </div>
        </div>

        <dl className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 sm:p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Medicine</dt>
            <dd className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">{refill.medicineName}</dd>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 sm:p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Status</dt>
            <dd className="mt-2">
              <span
                aria-label={`Status: ${meta.label}`}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${meta.color}`}
              >
                <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {meta.label}
              </span>
            </dd>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 sm:p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Collection</dt>
            <dd className="mt-1.5 text-sm text-[var(--text-primary)]">
              {refill.pickupPreference === "delivery" ? "Delivery" : "Pickup"}
              {refill.preferredDate ? ` · ${refill.preferredDate.toLocaleDateString("en-KE")}` : ""}
            </dd>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 sm:p-4">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">
              <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
              Last updated
            </dt>
            <dd className="mt-1.5 text-sm text-[var(--text-primary)]">{refill.statusUpdatedAt.toLocaleString("en-KE")}</dd>
          </div>
        </dl>

        <p className="mt-5 text-xs leading-5 text-[var(--text-secondary)]">
          This link only reveals the minimum information needed to track this refill and expires automatically. It does not provide access to your wider health record.
        </p>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link href={pharmacyHref} className="btn-primary min-h-10 px-4 text-sm sm:min-h-11 sm:px-5">Pharmacy home</Link>
          <Link href="/login" className="btn-ghost min-h-10 w-auto px-4 text-sm sm:min-h-11 sm:px-5">Sign in for full history</Link>
        </div>
      </div>

      <div className="relative z-10 mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] px-4 py-3 text-xs text-[var(--text-primary)]">
        <PhoneCall className="h-4 w-4 shrink-0 text-[var(--status-danger)]" aria-hidden="true" />
        <span>
          Urgent symptoms? Do not wait for a refill update — call{" "}
          <a href="tel:999" className="font-bold text-[var(--status-danger)] underline">999</a> or{" "}
          <a href="tel:112" className="font-bold text-[var(--status-danger)] underline">112</a>.
        </span>
      </div>
    </main>
  );
}
