"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[public route error]", error);
  }, [error]);

  return (
    <main className="flex min-h-[60vh] w-full items-center justify-center bg-[var(--bg-canvas)] px-5 py-16">
      <div className="w-full max-w-2xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 shadow-[var(--elev-1)] sm:p-9">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--status-warning-soft)] text-[var(--status-warning)]">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-[var(--text-primary)]">We couldn&apos;t load this page</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
          Your request was not completed. You can retry safely; no payment or health action should be repeated unless the page confirms it succeeded.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--brand-on-primary)] transition-colors hover:bg-[var(--brand-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] sm:min-h-11"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Retry
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] sm:min-h-11"
          >
            Home
          </Link>
        </div>
        {error.digest && <p className="mt-5 text-xs text-[var(--text-tertiary)]">Reference: {error.digest}</p>}
      </div>
    </main>
  );
}
