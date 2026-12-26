"use client";

import { useCallback, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { GlimmerCard } from "@/app/components/motion";
import styles from "./LandingEditorial.module.css";

interface SampleListing {
  pharmacy: string;
  area: string;
  status: "In stock" | "Low stock" | "Slots open";
  priceKes: number;
  fulfillment: string;
}

interface Scenario {
  id: string;
  label: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  listings: ReadonlyArray<SampleListing>;
}

const SCENARIOS: ReadonlyArray<Scenario> = [
  {
    id: "panadol",
    label: "Panadol 500mg",
    subtitle: "Pack of 20 tablets · Over the counter",
    ctaLabel: "Compare live prices",
    ctaHref: "/medicines?q=Panadol",
    listings: [
      {
        pharmacy: "Westlands Corner Pharmacy",
        area: "Westlands, Nairobi",
        status: "In stock",
        priceKes: 120,
        fulfillment: "Pickup 10 min · M-Pesa",
      },
      {
        pharmacy: "Kilimani Family Chemist",
        area: "Argwings Kodhek Rd",
        status: "In stock",
        priceKes: 130,
        fulfillment: "Delivery ~30 min · M-Pesa",
      },
      {
        pharmacy: "Parklands Apothecary",
        area: "3rd Parklands Ave",
        status: "Low stock",
        priceKes: 125,
        fulfillment: "Pickup 15 min · M-Pesa",
      },
    ],
  },
  {
    id: "screening",
    label: "BP & Glucose Check",
    subtitle: "Walk-in pharmacist screening · 15 min",
    ctaLabel: "Browse clinical services",
    ctaHref: "/services",
    listings: [
      {
        pharmacy: "Lavington Care Pharmacy",
        area: "Lavington, Nairobi",
        status: "Slots open",
        priceKes: 250,
        fulfillment: "Today from 10:00 · M-Pesa",
      },
      {
        pharmacy: "Nyali Harbour Chemist",
        area: "Links Rd, Mombasa",
        status: "Slots open",
        priceKes: 200,
        fulfillment: "Walk-in open · M-Pesa",
      },
      {
        pharmacy: "Milimani Health Counter",
        area: "Milimani, Kisumu",
        status: "Slots open",
        priceKes: 250,
        fulfillment: "Today from 14:00 · M-Pesa",
      },
    ],
  },
  {
    id: "refill",
    label: "Prescription Refill",
    subtitle: "Pharmacist check before dispensing",
    ctaLabel: "Upload a prescription",
    ctaHref: "/refill",
    listings: [
      {
        pharmacy: "Upper Hill Dispensing",
        area: "Upper Hill, Nairobi",
        status: "In stock",
        priceKes: 650,
        fulfillment: "Quote in ~12 min · M-Pesa",
      },
      {
        pharmacy: "Karen Crossroads Chemist",
        area: "Karen, Nairobi",
        status: "In stock",
        priceKes: 680,
        fulfillment: "Delivery ~40 min · M-Pesa",
      },
      {
        pharmacy: "Eldoret Central Pharmacy",
        area: "Oginga Odinga St",
        status: "Low stock",
        priceKes: 640,
        fulfillment: "Pickup today · M-Pesa",
      },
    ],
  },
];

function statusClasses(status: SampleListing["status"]): string {
  if (status === "Low stock") {
    return "bg-[var(--status-warning-soft)] text-[var(--status-warning)]";
  }
  return "bg-[var(--status-success-soft)] text-[var(--status-success)]";
}

/**
 * Tactile editorial price & care preview on `/`.
 * Wrapped in a featured GlimmerCard with compact horizontal scrollable tabs
 * demonstrating KES pricing, live stock status, and M-Pesa fulfillment.
 */
export default function InteractivePricePreview() {
  const [activeId, setActiveId] = useState<string>(SCENARIOS[0].id);
  const activeIndex = Math.max(
    0,
    SCENARIOS.findIndex((s) => s.id === activeId),
  );
  const active = SCENARIOS[activeIndex];

  const onTabKeyDown = useCallback(
    (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setActiveId(SCENARIOS[(index + 1) % SCENARIOS.length].id);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActiveId(
          SCENARIOS[(index - 1 + SCENARIOS.length) % SCENARIOS.length].id,
        );
      } else if (event.key === "Home") {
        event.preventDefault();
        setActiveId(SCENARIOS[0].id);
      } else if (event.key === "End") {
        event.preventDefault();
        setActiveId(SCENARIOS[SCENARIOS.length - 1].id);
      }
    },
    [],
  );

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <p
            className={`${styles.eyebrowRule} text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]`}
          >
            Live preview
          </p>
          <h2
            className="mt-2.5 text-[clamp(1.65rem,3.6vw,2.6rem)] font-medium leading-[1.08] tracking-[-0.026em] text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display), Georgia, serif" }}
          >
            Clear prices before you{" "}
            <em className="font-normal italic text-[var(--brand-primary)]">
              travel
            </em>
            .
          </h2>
        </div>

        {/* Compact horizontal scrollable segmented switcher */}
        <div
          role="tablist"
          aria-label="Care scenarios"
          data-lenis-prevent-horizontal
          className="inline-flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 shadow-[var(--elev-1)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:w-auto"
        >
          {SCENARIOS.map((scenario, index) => {
            const isActive = scenario.id === active.id;
            return (
              <button
                key={scenario.id}
                role="tab"
                id={`preview-tab-${scenario.id}`}
                type="button"
                aria-selected={isActive}
                aria-controls={`preview-panel-${scenario.id}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveId(scenario.id)}
                onKeyDown={(e) => onTabKeyDown(index, e)}
                className={`afyvia-focus-ring min-h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-colors sm:px-4 sm:text-[13px] ${
                  isActive
                    ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] shadow-[var(--elev-1)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
                }`}
              >
                {scenario.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured GlimmerCard preview surface */}
      <GlimmerCard featured className="mt-5 sm:mt-7">
        <div
          role="tabpanel"
          id={`preview-panel-${active.id}`}
          aria-labelledby={`preview-tab-${active.id}`}
          key={active.id}
          className={`${styles.previewPanel} overflow-hidden rounded-[inherit]`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4 py-3 sm:px-7 sm:py-3.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {active.label}
              </span>
              <span className="text-xs text-[var(--text-tertiary)]">
                {active.subtitle}
              </span>
            </div>
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-tertiary)] sm:text-xs">
              Illustrative sample
            </span>
          </div>

          <ul className="divide-y divide-[var(--border-subtle)]">
            {active.listings.map((item) => (
              <li
                key={item.pharmacy}
                className="flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-[var(--bg-panel)]/55 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-7 sm:py-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-[15px] font-semibold text-[var(--text-primary)] sm:text-base">
                      {item.pharmacy}
                    </p>
                    <ShieldCheck
                      className="h-4 w-4 shrink-0 text-[var(--accent-warm-icon)]"
                      aria-label="PPB-licensed pharmacy"
                    />
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-tertiary)] sm:text-[13px]">
                    {item.area}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 sm:shrink-0 sm:justify-end sm:gap-5">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold sm:py-1 ${statusClasses(item.status)}`}
                    >
                      {item.status}
                    </span>

                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                      {item.fulfillment.includes("M-Pesa") ? (
                        <Smartphone
                          className="h-3.5 w-3.5 text-[var(--brand-primary)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Clock
                          className="h-3.5 w-3.5 text-[var(--brand-primary)]"
                          aria-hidden="true"
                        />
                      )}
                      {item.fulfillment}
                    </span>
                  </div>

                  <span className="clinical-num min-w-[4.75rem] text-right text-[15px] font-semibold text-[var(--text-primary)] sm:min-w-[5.25rem] sm:text-lg">
                    KES {item.priceKes}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-4 py-3 sm:px-7 sm:py-3.5">
            <p className="text-xs text-[var(--text-tertiary)]">
              Illustrative sample prices. Real stock updates from licensed branches.
            </p>
            <Link
              href={active.ctaHref}
              className="afyvia-focus-ring inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
            >
              {active.ctaLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </GlimmerCard>
    </div>
  );
}
