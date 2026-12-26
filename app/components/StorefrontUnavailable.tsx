import Link from "next/link";
import { Compass, PhoneOff, ShieldQuestion } from "lucide-react";
import { platform } from "@/app/lib/data";

/**
 * Rendered when a visitor opens an explicit `/p/{slug}` that no longer (or
 * never did) points at a live pharmacy. Deliberately distinct from the
 * "choose a pharmacy" state: the URL named a tenant that isn't here.
 */
export default function StorefrontUnavailable({
  slug,
  next,
}: {
  slug: string | null;
  next: string;
}) {
  const backHref = next && !next.startsWith("/p/") ? `/?from=${encodeURIComponent(next)}` : "/";

  return (
    <div className="flex min-h-[75dvh] items-center justify-center bg-[var(--bg-canvas)] px-4 py-16 text-[var(--text-primary)] sm:px-6 sm:py-24">
      <main className="w-full max-w-xl rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center shadow-[var(--elev-1)] sm:p-10">
        <span
          className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--brand-soft)] text-[var(--brand-primary)]"
          aria-hidden
        >
          {slug ? <ShieldQuestion className="h-7 w-7" /> : <PhoneOff className="h-7 w-7" />}
        </span>

        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--brand-primary)]">
          {platform.name} network
        </p>
        <h1
          className="mx-auto mt-2 max-w-md text-balance text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl"
          style={{ fontFamily: "var(--font-display), serif" }}
        >
          This pharmacy storefront isn&apos;t open right now
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {slug ? (
            <>
              Nothing live answers to{" "}
              <code className="clinical-num rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-1.5 py-0.5 text-[0.875em] text-[var(--brand-primary)]">
                /p/{slug}
              </code>
              . The pharmacy may still be in review, temporarily paused, or the link may be mistyped.
            </>
          ) : (
            <>
              The pharmacy you tried to reach is not available. It may still be in review, or the
              link may be out of date.
            </>
          )}{" "}
          Browse verified pharmacies on the network instead to check stock and compare KES prices.
        </p>

        <div className="mt-7 grid gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:justify-center">
          <Link
            href="/pharmacies"
            className="btn-primary min-h-12 w-full justify-center sm:w-auto"
          >
            <Compass className="h-4 w-4" aria-hidden />
            Browse pharmacies
          </Link>
          <Link
            href={backHref}
            className="btn-ghost min-h-12 w-full justify-center sm:w-auto"
          >
            Back to {platform.name}
          </Link>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-[var(--text-tertiary)]">
          Are you the owner? Continue your{" "}
          <Link href="/onboard" className="font-semibold text-[var(--brand-primary)] hover:underline">
            onboarding application
          </Link>{" "}
          to publish this storefront.
        </p>
      </main>
    </div>
  );
}
