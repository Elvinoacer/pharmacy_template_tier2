import Link from "next/link";
import { CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { prisma } from "@/app/lib/db";
import { createHash } from "crypto";
import { CaregiverAcceptForm } from "@/app/components/CaregiverAcceptForm";

export const metadata = { title: "Accept caregiver invite" };

type InviteState =
  | { kind: "missing" }
  | { kind: "invalid" }
  | { kind: "expired"; email: string }
  | { kind: "used"; email: string }
  | {
      kind: "valid";
      inviteId: string;
      caregiverName: string;
      patientName: string;
      email: string;
      token: string;
    };

async function getInviteState(token?: string): Promise<InviteState> {
  if (!token) return { kind: "missing" };

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const invite = await prisma.caregiverInvite.findUnique({
    where: { tokenHash },
    include: { caregiver: { include: { customer: { select: { fullName: true } } } } },
  });

  if (!invite) return { kind: "invalid" };
  if (invite.acceptedAt) return { kind: "used", email: invite.email };
  if (invite.expiresAt < new Date()) return { kind: "expired", email: invite.email };

  return {
    kind: "valid",
    inviteId: invite.id,
    caregiverName: invite.caregiver.caregiverName,
    patientName: invite.caregiver.customer.fullName,
    email: invite.email,
    token,
  };
}

export default async function CaregiverAcceptPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const state = await getInviteState(token);

  return (
    <main className="min-h-dvh bg-[var(--bg-canvas)] px-4 py-12 sm:py-16">
      <section className="mx-auto max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)] sm:p-8">
        {state.kind === "valid" ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[var(--brand-primary)]" aria-hidden />
            <h1 className="mt-4 text-2xl font-bold text-[var(--text-primary)]">Caregiver invitation</h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              Hi {state.caregiverName}, you&apos;ve been invited to help manage refills and pickup
              reminders for <strong className="text-[var(--text-primary)]">{state.patientName}</strong>.
            </p>
            <div className="mt-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 text-left text-sm">
              <p className="font-semibold text-[var(--text-primary)]">Invite email</p>
              <p className="mt-1 break-all text-[var(--text-secondary)]">{state.email}</p>
            </div>
            <div className="mt-6 text-left">
              <CaregiverAcceptForm
                token={state.token}
                defaultName={state.caregiverName}
                email={state.email}
              />
            </div>
          </div>
        ) : (
          <div className="text-center">
            {state.kind === "expired" ? (
              <Clock className="mx-auto h-12 w-12 text-[var(--status-warning)]" aria-hidden />
            ) : (
              <AlertCircle className="mx-auto h-12 w-12 text-[var(--status-danger)]" aria-hidden />
            )}
            <h1 className="mt-4 text-2xl font-bold text-[var(--text-primary)]">
              {state.kind === "expired"
                ? "Invite expired"
                : state.kind === "used"
                  ? "Invite already accepted"
                  : "Invalid invite link"}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {state.kind === "expired"
                ? `This caregiver invitation for ${state.email} has expired. Ask the patient to send a new invite from their portal.`
                : state.kind === "used"
                  ? `This caregiver invitation for ${state.email} has already been used. Sign in to continue.`
                  : "We couldn't find a valid caregiver invitation for this link."}
            </p>
            <Link
              href="/login"
              className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--brand-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)]"
            >
              Go to sign in
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
