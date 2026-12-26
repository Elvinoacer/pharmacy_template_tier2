"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Modal } from "./Modal";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";

type Decision = {
  id: string;
  name: string;
  slug: string;
  status: "approved" | "rejected" | "needs_info";
  notes: string | null;
  decidedAt: string;
};

const STORAGE_PREFIX = "afyvia_verify_seen_";

function seenKey(d: Decision) {
  return `${STORAGE_PREFIX}${d.id}_${d.status}_${d.decidedAt}`;
}

function wasSeen(d: Decision): boolean {
  try {
    return localStorage.getItem(seenKey(d)) === "1";
  } catch {
    return false;
  }
}

function markSeen(d: Decision) {
  try {
    localStorage.setItem(seenKey(d), "1");
  } catch {
    /* ignore quota / private mode */
  }
}

export default function VerificationStatusModal() {
  const [decision, setDecision] = useState<Decision | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/me/verification-status", {
          credentials: "same-origin",
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { success?: boolean; data?: Decision[] };
        if (!json.success || !json.data?.length || cancelled) return;

        const unseen = json.data.find((d) => !wasSeen(d));
        if (!unseen || cancelled) return;
        setDecision(unseen);
        setOpen(true);
      } catch {
        /* best-effort */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const dismiss = useCallback(() => {
    if (decision) markSeen(decision);
    setOpen(false);
    setDecision(null);
  }, [decision]);

  if (!decision) return null;

  const isApproved = decision.status === "approved";
  const isRejected = decision.status === "rejected";
  const isNeedsInfo = decision.status === "needs_info";

  const title = isApproved
    ? "Your pharmacy has been verified"
    : isRejected
      ? "Application update"
      : "More information needed";

  const Icon = isApproved ? CheckCircle2 : isRejected ? AlertCircle : Info;
  const iconClass = isApproved
    ? "text-[var(--status-success)]"
    : isRejected
      ? "text-[var(--status-danger)]"
      : "text-[var(--status-warning)]";

  const ctaHref = isApproved
    ? "/admin/setup"
    : isNeedsInfo
      ? "/onboard"
      : "/for-pharmacies";
  const ctaLabel = isApproved
    ? "Continue to setup"
    : isNeedsInfo
      ? "Update application"
      : "Back to for pharmacies";

  return (
    <Modal
      open={open}
      onClose={dismiss}
      title={
        <span className="inline-flex items-center gap-2 text-[var(--text-primary)]">
          <Icon className={`h-5 w-5 shrink-0 ${iconClass}`} aria-hidden="true" />
          {title}
        </span>
      }
      footer={
        <>
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
          >
            Dismiss
          </button>
          <Link
            href={ctaHref}
            onClick={dismiss}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition-colors hover:bg-[var(--brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
          >
            {ctaLabel}
          </Link>
        </>
      }
    >
      <p className="mb-3 text-sm leading-relaxed text-[var(--text-secondary)]">
        <strong className="text-[var(--text-primary)]">{decision.name}</strong>
        {isApproved && (
          <>
            {" "}has been approved to join the Afyvia Pharmacy Network. Finish the setup checklist
            to list your storefront when you are ready.
          </>
        )}
        {isRejected && (
          <>
            {" "}was not approved at this time. You can review the reason below and contact support
            if you have additional documentation.
          </>
        )}
        {isNeedsInfo && (
          <>
            {" "}needs a few more details before verification can complete. Update and resubmit from
            onboarding.
          </>
        )}
      </p>
      {decision.notes ? (
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-secondary)]">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">
            {isRejected ? "Reason" : isNeedsInfo ? "What we need" : "Note"}
          </p>
          <p className="whitespace-pre-wrap text-[var(--text-primary)]">{decision.notes}</p>
        </div>
      ) : null}
    </Modal>
  );
}
