"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { Phone, Mail, Clock, ChevronRight, ShieldCheck, MessageSquare, FileText } from "lucide-react";
import { toast } from "@/app/components/Toaster";
import { REFILL_STATUSES, refillStatusMeta } from "@/app/lib/types";
import { formatDateTime } from "@/app/lib/time";
import { RefillReviewCockpit } from "./RefillReviewCockpit";
import { PatientContactModal } from "./RefillContactModal";

export type RefillRowData = {
  id: string;
  status: string;
  medicineName: string;
  rxReference: string | null;
  source: string;
  customerName: string | null;
  customerFullName: string | null;
  customerId: string | null;
  phone: string | null;
  email: string | null;
  notes?: string | null;
  attachmentUrls?: string[];
  createdAt: Date | string;
};

export function RefillRow({
  refill,
  onReview,
}: {
  refill: RefillRowData;
  onReview?: (id: string) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [showReview, setShowReview] = useState(false);
  const [showContact, setShowContact] = useState(false);

  const meta = refillStatusMeta(refill.status);
  const customerLabel = refill.customerName || refill.customerFullName || "Guest";
  const customerHref = refill.customerId ? `/admin/customers/${refill.customerId}` : null;
  const created = typeof refill.createdAt === "string" ? refill.createdAt : refill.createdAt.toISOString();

  function onStatusChange(formData: FormData) {
    const newStatus = String(formData.get("status") || "");
    if (newStatus === refill.status) return;
    startTransition(async () => {
      try {
        const r = await fetch("/api/admin/refills/update", {
          method: "POST",
          body: formData,
        });
        const body = (await r.json().catch(() => ({}))) as {
          error?: string;
          message?: string;
        };
        if (!r.ok) {
          if (body.error === "insufficient_stock" || body.message?.toLowerCase().includes("stock")) {
            toast.error(body.message || "Insufficient stock to fulfill this refill.");
          } else {
            toast.error(body.message || "Could not update status — please try again.");
          }
          return;
        }
        const label = REFILL_STATUSES.find((s) => s.value === newStatus)?.label || newStatus;
        toast.success(`Refill status updated to "${label}"`);
        router.refresh();
      } catch {
        toast.error("Could not update status — please try again.");
      }
    });
  }

  return (
    <>
      <tr
        className={`group ${customerHref ? "cursor-pointer" : ""} hover:bg-[var(--admin-hover)] transition`}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest("form") || target.closest("button") || target.closest("a") || target.closest("select")) return;
          if (customerHref) router.push(customerHref);
        }}
      >
        {/* Customer */}
        <td>
          <div className="flex items-center gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-semibold admin-text">{customerLabel}</p>
                {customerHref && (
                  <ChevronRight className="h-3 w-3 admin-soft opacity-0 transition group-hover:opacity-100" />
                )}
              </div>
              <div className="mt-0.5 flex flex-wrap gap-2 text-sm admin-soft">
                {refill.phone && (
                  <span className="inline-flex items-center gap-0.5 font-mono">
                    <Phone className="h-2.5 w-2.5" /> {refill.phone}
                  </span>
                )}
                {refill.email && (
                  <span className="inline-flex items-center gap-0.5">
                    <Mail className="h-2.5 w-2.5" /> {refill.email}
                  </span>
                )}
              </div>
            </div>
          </div>
        </td>

        {/* Medicine */}
        <td>
          <div className="flex items-center gap-1.5 flex-wrap">
            <p className="font-medium admin-text">{refill.medicineName}</p>
            {refill.attachmentUrls && refill.attachmentUrls.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2 py-0.5 text-sm font-bold text-indigo-700 dark:text-indigo-400">
                <FileText className="h-2.5 w-2.5" /> Rx Scan ({refill.attachmentUrls.length})
              </span>
            )}
            {refill.notes && (
              <span
                title={refill.notes}
                className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-sm font-medium text-amber-800 dark:text-amber-400"
              >
                <MessageSquare className="h-2.5 w-2.5" /> Notes
              </span>
            )}
          </div>
          <p className="font-mono text-sm admin-soft">{refill.rxReference || "—"}</p>
        </td>

        {/* Source */}
        <td>
          <span className="inline-flex items-center rounded-full bg-[var(--admin-inset)] px-2 py-0.5 text-sm font-medium capitalize admin-muted">
            {refill.source}
          </span>
        </td>

        {/* Submitted */}
        <td className="text-sm admin-muted">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-2.5 w-2.5" />
            {formatDateTime(created)}
          </span>
        </td>

        {/* Status */}
        <td>
          <span className={`rounded-full px-2 py-0.5 text-sm font-semibold ${meta.color}`}>
            {meta.label}
          </span>
        </td>

        {/* Actions & Update */}
        <td>
          <div className="flex flex-wrap items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => (onReview ? onReview(refill.id) : setShowReview(true))}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-3.5 text-sm font-semibold text-[var(--brand-on-primary)] transition [@media(hover:hover)]:hover:bg-[var(--brand-primary-hover)]"
            >
              <ShieldCheck className="h-4 w-4" /> Review
            </button>

            <button
              type="button"
              onClick={() => setShowContact(true)}
              title="Message patient"
              aria-label={`Message ${customerLabel}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--brand-primary)] transition [@media(hover:hover)]:hover:bg-[var(--brand-soft)]"
            >
              <MessageSquare className="h-4 w-4" />
            </button>

            <form action={onStatusChange} className="flex items-center gap-1">
              <input type="hidden" name="id" value={refill.id} />
              <label className="sr-only" htmlFor={`refill-status-${refill.id}`}>
                Set refill status for {refill.medicineName}
              </label>
              <select
                id={`refill-status-${refill.id}`}
                name="status"
                defaultValue={refill.status}
                disabled={pending}
                onChange={(e) => e.currentTarget.form?.requestSubmit()}
                title="Change status — applies immediately"
                className="min-h-11 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-2.5 text-sm text-[var(--text-primary)] focus-visible:border-[var(--brand-primary)] focus-visible:outline-none disabled:opacity-60"
              >
                {REFILL_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </form>
          </div>
        </td>
      </tr>

      {showReview && (
        <RefillReviewCockpit
          refillId={refill.id}
          onClose={() => setShowReview(false)}
          onUpdated={() => router.refresh()}
        />
      )}

      {showContact && (
        <PatientContactModal
          target={{
            customerId: refill.customerId || "",
            customerName: customerLabel,
            phone: refill.phone,
            email: refill.email,
            medicineName: refill.medicineName,
            refillRequestId: refill.id,
          }}
          onClose={() => setShowContact(false)}
        />
      )}
    </>
  );
}
