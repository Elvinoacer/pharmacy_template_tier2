"use client";

import Link from "next/link";
import Reveal from "./Reveal";
import { useTenantHref } from "./TenantLink";
import { AtmosphericCanvas } from "@/app/components/motion";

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
    <section className="px-4 py-9 sm:px-6 sm:py-14 lg:px-8">
      <Reveal>
        <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-2xl border border-[#273140] bg-[var(--surface-dark-band,#0d1624)] px-5 py-8 text-[#f1f5f9] shadow-[var(--elev-2),inset_0_1px_0_rgba(255,255,255,0.06)] sm:rounded-3xl sm:px-10 sm:py-11 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-12 lg:py-13">
          <AtmosphericCanvas variant="vault" twinkle />
          <div className="relative z-10 max-w-xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#ebb387]">
              <span className="h-px w-5 bg-[#ebb387]/70" aria-hidden="true" />
              {eyebrow}
            </p>
            <h2
              className="mt-2.5 text-balance text-[clamp(1.55rem,3.3vw,2.35rem)] font-medium leading-[1.1] tracking-[-0.026em] text-[#f1f5f9]"
              style={{ fontFamily: "var(--font-display), serif" }}
            >
              {title}
            </h2>
            <p className="mt-2.5 max-w-[52ch] text-[15px] leading-relaxed text-[#c8d2de] sm:text-base">
              {description}
            </p>
          </div>

          <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3 lg:mt-0 lg:shrink-0">
            <Link
              href={primary}
              className="inline-flex min-h-10 w-auto items-center justify-center rounded-xl bg-[#96c6fc] px-5 py-2.5 text-sm font-semibold text-[#0b1524] transition-colors hover:bg-[#b8d9fd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96c6fc] active:scale-[0.98] sm:min-h-11 sm:px-6"
            >
              {primaryLabel}
            </Link>
            <Link
              href={secondary}
              className="inline-flex min-h-10 w-auto items-center justify-center rounded-xl border border-[#425066] bg-transparent px-5 py-2.5 text-sm font-semibold text-[#f1f5f9] transition-colors hover:border-[#96c6fc] hover:bg-[#1a2638] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96c6fc] active:scale-[0.98] sm:min-h-11 sm:px-6"
            >
              {secondaryLabel}
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
