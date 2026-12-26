"use client";

import Link from "next/link";
import { ArrowRight, Loader2, Search, Sparkles } from "lucide-react";
import { getAssistIntent } from "@/app/lib/assist-catalog";

export type AssistPayload = {
  source: "ai" | "rules";
  intent: { id: string; label: string; blurb: string };
  message: string;
  actions: Array<{ label: string; href: string; description: string; primary?: boolean }>;
  followups: string[];
};

type AssistTheme = "dark" | "light" | "adaptive";

export function isAssistPayload(value: unknown): value is AssistPayload {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.message === "string" &&
    Array.isArray(v.actions) &&
    typeof (v as { intent?: { id?: unknown } }).intent?.id === "string"
  );
}

export function AssistSkeleton({ theme = "adaptive" }: { theme?: AssistTheme }) {
  const bg =
    theme === "dark"
      ? "bg-[#1b2430]"
      : theme === "light"
        ? "bg-[#f2ede4]"
        : "bg-[var(--bg-surface-subtle)]";
  const text =
    theme === "dark"
      ? "text-[#c8d2de]"
      : theme === "light"
        ? "text-[#404652]"
        : "text-[var(--text-secondary)]";

  return (
    <div className="assist-enter space-y-2.5" aria-live="polite" aria-label="Thinking">
      <div className={`flex items-center gap-2 text-xs font-medium ${text}`}>
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        Reading what you need…
      </div>
      {[0, 1].map((i) => (
        <div key={i} className={`h-12 rounded-xl ${bg}`} />
      ))}
    </div>
  );
}

export default function AssistResultCards({
  result,
  theme = "adaptive",
  onFollowup,
}: {
  result: AssistPayload;
  theme?: AssistTheme;
  onFollowup?: (query: string) => void;
}) {
  const icon = getAssistIntent(result.intent.id)?.icon ?? Search;
  const Icon = icon;

  const shell =
    theme === "dark"
      ? "border border-[#273140] bg-[#161d27] hover:border-[#96c6fc]"
      : theme === "light"
        ? "border border-[#e2dcd0] bg-white hover:border-[#1b3a63]"
        : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]";
  const pill =
    theme === "dark"
      ? "border-[#1e3452] bg-[#16263b] text-[#96c6fc]"
      : theme === "light"
        ? "border-[#d0dfef] bg-[#e8eff7] text-[#1b3a63]"
        : "border-[var(--border-subtle)] bg-[var(--brand-soft)] text-[var(--brand-primary)]";
  const messageText =
    theme === "dark"
      ? "text-[#f1f5f9]"
      : theme === "light"
        ? "text-[#14181f]"
        : "text-[var(--text-primary)]";
  const titleText = messageText;
  const descText =
    theme === "dark"
      ? "text-[#c8d2de]"
      : theme === "light"
        ? "text-[#404652]"
        : "text-[var(--text-secondary)]";
  const chip =
    theme === "dark"
      ? "border-[#273140] bg-[#1b2430] text-[#c8d2de] hover:border-[#96c6fc] hover:text-white"
      : theme === "light"
        ? "border-[#e2dcd0] bg-[#f2ede4] text-[#14181f] hover:border-[#1b3a63]"
        : "border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]";
  const footNote =
    theme === "dark"
      ? "text-[#aab9cb]"
      : theme === "light"
        ? "text-[#545961]"
        : "text-[var(--text-tertiary)]";
  const primaryShell =
    theme === "dark"
      ? "border border-[#96c6fc] bg-[#96c6fc] text-[#0b1524] hover:bg-[#b8d9fd]"
      : theme === "light"
        ? "border border-[#1b3a63] bg-[#1b3a63] text-white hover:bg-[#132947]"
        : "border border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]";

  return (
    <div className="assist-enter min-w-0">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className={`inline-flex min-w-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${pill}`}>
          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{result.intent.label}</span>
        </span>
        {result.source === "ai" && (
          <span className={`inline-flex items-center gap-1 text-xs font-medium ${footNote}`}>
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Smart match
          </span>
        )}
      </div>

      <p className={`mt-2.5 break-words text-sm leading-relaxed ${messageText}`}>{result.message}</p>

      <div className="mt-3 space-y-2">
        {result.actions.map((action) =>
          action.primary ? (
            <Link
              key={`${action.href}-${action.label}`}
              href={action.href}
              className={`flex min-h-12 min-w-0 items-center justify-between gap-3 rounded-xl px-4 py-3 transition-colors ${primaryShell}`}
            >
              <span className="min-w-0 flex-1">
                <span className="block break-words text-sm font-semibold">{action.label}</span>
                {action.description && (
                  <span className="mt-0.5 block line-clamp-2 text-xs leading-4 opacity-90">
                    {action.description}
                  </span>
                )}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              key={`${action.href}-${action.label}`}
              href={action.href}
              className={`flex min-h-12 min-w-0 items-center justify-between gap-3 rounded-xl px-4 py-2.5 transition-colors ${shell}`}
            >
              <span className="min-w-0 flex-1">
                <span className={`block break-words text-sm font-semibold ${titleText}`}>{action.label}</span>
                {action.description && (
                  <span className={`mt-0.5 block line-clamp-2 text-xs leading-4 ${descText}`}>
                    {action.description}
                  </span>
                )}
              </span>
              <ArrowRight className={`h-4 w-4 shrink-0 ${descText}`} aria-hidden="true" />
            </Link>
          ),
        )}
      </div>

      {result.followups.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={`text-xs font-medium ${footNote}`}>Also try</span>
          {result.followups.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => onFollowup?.(f)}
              className={`min-h-11 max-w-full rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${chip}`}
            >
              <span className="line-clamp-1">{f}</span>
            </button>
          ))}
        </div>
      )}

      <p className={`mt-3 text-xs leading-relaxed ${footNote}`}>
        Guidance only — not medical advice. In an emergency call 999 or 112.
      </p>
    </div>
  );
}
