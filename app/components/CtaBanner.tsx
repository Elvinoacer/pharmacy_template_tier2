"use client";

import Link from "next/link";
import Reveal from "./Reveal";
import { useTenantHref } from "./TenantLink";

export default function CtaBanner({
  eyebrow = "Get in touch",
  title = "Ready to visit or need a refill?",
  description = "Call us, message on WhatsApp, or use a quick online form — we are here to help.",
  primaryHref = "/contact",
  primaryLabel = "Contact us",
  secondaryHref = "/refill",
  secondaryLabel = "Request a refill",
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  const primary = useTenantHref(primaryHref);
  const secondary = useTenantHref(secondaryHref);

  return (
    <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Reveal>
        <div className="mx-auto max-w-6xl rounded-2xl border border-[#254f45] bg-[#0c2620] px-6 py-10 text-[#f1f6f4] shadow-[var(--elev-2)] sm:rounded-3xl sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-12 lg:py-14">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5eead4]">
              {eyebrow}
            </p>
            <h2
              className="mt-2 text-balance text-[clamp(1.5rem,3.2vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.022em] text-[#f1f6f4]"
              style={{ fontFamily: "var(--font-display), serif" }}
            >
              {title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#c4d9d1]">
              {description}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:mt-0 lg:shrink-0">
            <Link
              href={primary}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#f1f6f4] px-6 py-3 text-sm font-semibold text-[#0c2620] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4] sm:w-auto"
            >
              {primaryLabel}
            </Link>
            <Link
              href={secondary}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-[#4c7d71] bg-transparent px-6 py-3 text-sm font-semibold text-[#f1f6f4] transition-colors hover:bg-[#153a31] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4] sm:w-auto"
            >
              {secondaryLabel}
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
