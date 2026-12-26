"use client";

import { useState, useEffect, useTransition } from "react";
import { Send, Loader2 } from "lucide-react";
import { inviteCaregiverAction } from "@/app/actions/portal";
import { toast } from "@/app/components/Toaster";

export function InviteCaregiverForm({
  caregiverId,
  cooldownRemainingSeconds = 0,
}: {
  caregiverId: string;
  cooldownRemainingSeconds?: number;
}) {
  const [remaining, setRemaining] = useState(cooldownRemainingSeconds);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (remaining <= 0) return;
    const id = window.setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(id);
  }, [remaining]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (remaining > 0 || pending) return;
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        await inviteCaregiverAction(fd);
        toast.success("Invitation email sent.");
        setRemaining(
          Number(
            process.env.NEXT_PUBLIC_CAREGIVER_INVITE_COOLDOWN_SECONDS ||
              process.env.NEXT_PUBLIC_CAREGIVER_INVITE_COOLDOWN ||
              60,
          ),
        );
      } catch {
        toast.error("Could not send invite. Try again shortly.");
      }
    });
  }

  return (
    <form onSubmit={onSubmit}>
      <input type="hidden" name="id" value={caregiverId} />
      <button
        type="submit"
        disabled={remaining > 0 || pending}
        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--brand-primary)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)]"
        title="Send invite email so they can set up their caregiver account"
      >
        {pending ? (
          <><Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> Sending…</>
        ) : (
          <><Send className="h-3.5 w-3.5" aria-hidden /> {remaining > 0 ? `Resend in ${remaining}s` : "Send invite link"}</>
        )}
      </button>
    </form>
  );
}