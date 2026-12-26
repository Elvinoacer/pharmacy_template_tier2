import { redirect, notFound } from "next/navigation";
import { getSessionUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { CaregiverShell } from "@/app/components/caregiver/CaregiverShell";
import { CaregiverRefillForm } from "@/app/components/caregiver/CaregiverRefillForm";
import { requireCanRequestRefills } from "@/app/lib/services/caregiver-permissions";
import Link from "next/link";
import { Info, Clock, Truck, Store, Users, ArrowRight } from "lucide-react";

export const metadata = { title: "Request refill" };

export default async function CaregiverNewRefillPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string; prescriptionId?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/caregiver/refills/new");
  const sp = await searchParams;
  const links = await prisma.caregiver.findMany({
    where: { caregiverUserId: user.id, status: "active", canRequestRefills: true },
    include: {
      customer: { select: { id: true, fullName: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  // /caregiver/refills/new is also a valid entry point from the main
  // Refills page. Do not bounce the caregiver away just because no patient
  // was selected yet: let them choose one they are authorized to act for.
  if (!sp.customerId) {
    if (links.length === 0) redirect("/caregiver/refills");
    if (links.length === 1) {
      const params = new URLSearchParams({ customerId: links[0].customerId });
      if (sp.prescriptionId) params.set("prescriptionId", sp.prescriptionId);
      redirect(`/caregiver/refills/new?${params.toString()}`);
    }

    return (
      <CaregiverShell
        user={user}
        title="New refill request"
        subtitle="Choose the patient you are authorized to request a refill for."
      >
        <div className="mx-auto w-full max-w-2xl">
          <div className="card-premium p-4 sm:p-5 lg:p-6">
            <div className="mb-4 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                <Users className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Select a patient</p>
                <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                  You can only request refills for patients who have granted you refill permission.
                </p>
              </div>
            </div>
            <div className="space-y-2">
              {links.map((caregiverLink) => (
                <Link
                  key={caregiverLink.customerId}
                  href={`/caregiver/refills/new?customerId=${encodeURIComponent(caregiverLink.customerId)}`}
                  className="flex min-h-11 min-w-0 items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-3 transition sm:px-4 hover:border-[var(--brand-primary)]/40 hover:bg-[var(--bg-surface-subtle)]"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{caregiverLink.customer.fullName}</p>
                    <p className="mt-0.5 text-sm text-[var(--text-secondary)]">Refill requests enabled</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[var(--brand-primary)]" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </CaregiverShell>
    );
  }

  // Verify the caregiver has refill permission for this patient.
  let link;
  try {
    link = await requireCanRequestRefills(user, sp.customerId);
  } catch {
    notFound();
  }

  const patient = await prisma.customerProfile.findUnique({
    where: { id: sp.customerId },
    select: {
      id: true,
      fullName: true,
      phone: true,
      user: { select: { email: true } },
      prescriptions: {
        where: { status: "active" },
        orderBy: { medicineName: "asc" },
      },
    },
  });
  if (!patient) notFound();

  return (
    <CaregiverShell
      user={user}
      title={`Request refill for ${patient.fullName}`}
      subtitle="A pharmacist will review every request before preparing the medication."
    >
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3 lg:gap-6">
        <aside className="space-y-3 lg:col-span-1">
          <div className="card-premium p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                <Info className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Submitting on behalf</p>
                <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                  This refill request will be attributed to <strong>{patient.fullName}</strong> and tagged as submitted by you ({link.caregiverName}).
                </p>
              </div>
            </div>
          </div>
          <div className="card-premium p-4">
            <p className="mb-3 text-sm font-semibold text-[var(--text-primary)]">What happens next</p>
            <ol className="space-y-2.5 text-sm">
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-sm font-bold text-[var(--brand-on-primary)]">1</span>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Submitted</p>
                  <p className="text-[var(--text-secondary)]">Request enters the pharmacist queue</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-sm font-bold text-[var(--brand-on-primary)]">2</span>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Under review</p>
                  <p className="text-[var(--text-secondary)]">Pharmacist verifies the prescription</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-sm font-bold text-[var(--brand-on-primary)]">3</span>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Preparing</p>
                  <p className="text-[var(--text-secondary)]">Medication is being prepared</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-sm font-bold text-[var(--brand-on-primary)]">4</span>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Ready for pickup</p>
                  <p className="text-[var(--text-secondary)]">Patient/caregiver notified automatically</p>
                </div>
              </li>
            </ol>
          </div>
          <div className="card-premium p-4">
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Clock className="h-4 w-4 text-[var(--brand-primary)]" />
                <span>Average review time: <strong className="text-[var(--text-primary)]">2 hours</strong></span>
              </div>
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Store className="h-4 w-4 text-[var(--brand-primary)]" />
                <span>Pickup at any branch</span>
              </div>
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Truck className="h-4 w-4 text-[var(--brand-primary)]" />
                <span>Home delivery available</span>
              </div>
            </div>
          </div>
        </aside>

        <div className="min-w-0 lg:col-span-2">
          <div className="card-premium p-4 sm:p-5 lg:p-6">
            <p className="mb-1 text-sm font-semibold text-[var(--text-primary)]">Refill details</p>
            <p className="mb-4 text-sm text-[var(--text-secondary)]">
              Select a prescription on file — medicine details are locked to the patient&apos;s record.
            </p>
            <CaregiverRefillForm
              customerId={patient.id}
              initialPrescriptionId={sp.prescriptionId}
              customerName={patient.fullName}
              prescriptions={patient.prescriptions.map((p) => ({
                id: p.id,
                medicineName: p.medicineName,
                dosage: p.dosage,
                rxReference: p.rxReference,
                refillsRemaining: p.refillsRemaining,
              }))}
            />
          </div>
        </div>
      </div>
    </CaregiverShell>
  );
}
