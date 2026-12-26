"use client";

import Link from "next/link";
import { AlertCircle, CheckCircle2, Info, ArrowRight } from "lucide-react";
import type {
  FeedbackAction,
  FeedbackTone,
  UploadFeedbackModel,
} from "@/app/lib/prescription-upload-feedback";

const TONE: Record<
  FeedbackTone,
  { wrap: string; icon: typeof Info; iconClass: string }
> = {
  info: {
    wrap: "border-[var(--border-strong)] bg-[var(--brand-soft)] text-[var(--text-primary)]",
    icon: Info,
    iconClass: "text-[var(--brand-primary)]",
  },
  success: {
    wrap: "border-[var(--status-success)] bg-[var(--status-success-soft)] text-[var(--text-primary)]",
    icon: CheckCircle2,
    iconClass: "text-[var(--status-success)]",
  },
  warning: {
    wrap: "border-[var(--status-warning)] bg-[var(--status-warning-soft)] text-[var(--text-primary)]",
    icon: AlertCircle,
    iconClass: "text-[var(--status-warning)]",
  },
  error: {
    wrap: "border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--text-primary)]",
    icon: AlertCircle,
    iconClass: "text-[var(--status-danger)]",
  },
};

const BUTTON: Record<NonNullable<FeedbackAction["variant"]>, string> = {
  primary:
    "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]",
  secondary:
    "border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]",
  ghost:
    "text-[var(--brand-primary)] underline-offset-2 hover:underline",
};

export function UploadFeedback({
  feedback,
  onAction,
  live = true,
}: {
  feedback: UploadFeedbackModel;
  onAction?: (id: string) => void;
  live?: boolean;
}) {
  const tone = TONE[feedback.tone];
  const Icon = tone.icon;
  const isAlert = feedback.tone === "error" || feedback.tone === "warning";

  return (
    <div
      className={`mt-5 rounded-2xl border px-4 py-4 sm:px-5 ${tone.wrap}`}
      role={isAlert ? "alert" : "status"}
      aria-live={live ? (isAlert ? "assertive" : "polite") : "off"}
    >
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${tone.iconClass}`} aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-snug text-[var(--text-primary)]">{feedback.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{feedback.message}</p>
          {feedback.actions.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {feedback.actions.map((action) => {
                const className = `inline-flex min-h-9 w-auto items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] sm:min-h-10 sm:px-3.5 sm:py-2 ${BUTTON[action.variant || "secondary"]}`;
                if (action.href) {
                  return (
                    <Link key={action.id} href={action.href} className={className}>
                      {action.label}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  );
                }
                return (
                  <button
                    key={action.id}
                    type="button"
                    className={className}
                    onClick={() => onAction?.(action.id)}
                  >
                    {action.label}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
