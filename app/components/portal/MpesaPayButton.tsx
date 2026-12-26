"use client";

import { useState } from "react";
import { Smartphone } from "lucide-react";
import { MpesaStkPanel } from "@/app/components/payments/MpesaStkPanel";

export function MpesaPayButton({
  orderId,
  accessToken,
  defaultPhone,
  guestMode = false,
}: {
  orderId: string;
  accessToken?: string;
  defaultPhone?: string;
  /** Public/guest checkout — uses an order access token for payment authorization. */
  guestMode?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <span className="inline-flex min-h-9 items-center gap-1 rounded-full bg-[var(--status-success-soft)] px-3 py-1 text-xs font-semibold text-[var(--status-success)]">
        Paid
      </span>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] sm:min-h-11 sm:w-auto"
      >
        <Smartphone className="h-4 w-4 shrink-0" aria-hidden />
        <span>Pay with M-Pesa</span>
      </button>
    );
  }

  return (
    <MpesaStkPanel
      orderId={orderId}
      accessToken={accessToken}
      defaultPhone={defaultPhone}
      guestMode={guestMode}
      compact
      onClose={() => setOpen(false)}
      onSuccess={() => {
        setDone(true);
        // Soft refresh so order badges update.
        setTimeout(() => {
          if (!guestMode && typeof window !== "undefined") window.location.reload();
        }, 1200);
      }}
    />
  );
}
