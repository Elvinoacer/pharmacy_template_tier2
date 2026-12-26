"use client";

import Link from "next/link";
import { tenantHref, useTenantSlug } from "./TenantLink";
import { AtmosphericCanvas } from "@/app/components/motion";

type Crumb = { label: string; href?: string };

export default function PageHero({
  eyebrow,
  title,
  description,
  crumbs,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  crumbs?: Crumb[];
  actions?: React.ReactNode;
}) {
  const slug = useTenantSlug();
  const homeHref = tenantHref(slug, "/");

  return (
    <section className="relative isolate overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 pb-8 pt-20 text-[var(--text-primary)] sm:px-6 sm:pb-12 sm:pt-28 lg:px-8">
      <AtmosphericCanvas variant="hero" />
      <div className="relative z-10 mx-auto max-w-6xl">
        {crumbs && crumbs.length > 0 ? (
          <nav aria-label="Breadcrumb" className="mb-3.5 sm:mb-4">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <li>
                <Link
                  href={homeHref}
                  className="inline-flex min-h-8 items-center transition-colors hover:text-[var(--brand-primary)]"
                >
                  Home
                </Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={c.label} className="flex min-w-0 items-center gap-1.5">
                  <span aria-hidden="true" className="text-[var(--text-tertiary)]">
                    /
                  </span>
                  {c.href && i < crumbs.length - 1 ? (
                    <Link
                      href={tenantHref(slug, c.href)}
                      className="inline-flex min-h-8 min-w-0 items-center truncate transition-colors hover:text-[var(--brand-primary)]"
                    >
                      {c.label}
                    </Link>
                  ) : (
                    <span
                      aria-current="page"
                      className="min-w-0 truncate font-semibold text-[var(--text-primary)]"
                    >
                      {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        {eyebrow ? (
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--accent-warm)]">
            <span className="h-px w-5 bg-[var(--accent-warm)]/60" aria-hidden="true" />
            {eyebrow}
          </p>
        ) : null}

        <h1
          className="mt-2 max-w-3xl text-balance text-[clamp(2rem,4.5vw,3.35rem)] font-medium leading-[1.06] tracking-[-0.028em] text-[var(--text-primary)]"
          style={{ fontFamily: "var(--font-display), serif" }}
        >
          {title}
        </h1>

        {description ? (
          <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {description}
          </p>
        ) : null}

        {actions ? <div className="mt-5">{actions}</div> : null}
      </div>
    </section>
  );
}
