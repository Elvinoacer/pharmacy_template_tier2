"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, AlertCircle } from "lucide-react";
import { redeemCouponAction, type ActionState } from "@/app/actions/portal";
import { PendingSubmitButton } from "@/app/components/PendingSubmitButton";
import { toast } from "@/app/components/Toaster";

export function RedeemCouponForm({
  couponId,
  canRedeem,
  pointsShort,
  alreadyRedeemed,
}: {
  couponId: string;
  canRedeem: boolean;
  pointsShort: number;
  alreadyRedeemed: boolean;
}) {
  const [state, formAction] = useActionState(redeemCouponAction, {} as ActionState);
  const redeemed = alreadyRedeemed || Boolean(state?.success);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      toast.success(state.success);
      // Prefer soft refresh over full page reload.
      const t = window.setTimeout(() => router.refresh(), 400);
      return () => window.clearTimeout(t);
    }
    if (state?.error) toast.error(state.error);
  }, [state, router]);

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="couponId" value={couponId} />
      <PendingSubmitButton
        disabled={!canRedeem || redeemed}
        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)]"
        pendingChildren={
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Redeeming…
          </>
        }
      >
        {redeemed ? (
          <>
            <Check className="h-3.5 w-3.5" /> Redeemed
          </>
        ) : canRedeem ? (
          <>
            <Check className="h-3.5 w-3.5" /> Redeem
          </>
        ) : (
          `Need ${pointsShort} more`
        )}
      </PendingSubmitButton>
      {state?.success && <p className="text-xs font-medium text-[var(--status-success)]">{state.success}</p>}
      {state?.error && (
        <p className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-danger)]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {state.error}
        </p>
      )}
    </form>
  );
}
