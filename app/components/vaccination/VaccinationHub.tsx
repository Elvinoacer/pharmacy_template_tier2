"use client";

import { useMemo, useState } from "react";
import TenantLink from "../TenantLink";
import Link from "next/link";
import {
  ShieldCheck,
  Syringe,
  CalendarCheck,
  AlertTriangle,
  CheckCircle2,
  Info,
  ChevronRight,
  Clock,
  ThermometerSnowflake,
  FileText,
  Users,
  Stethoscope,
  Megaphone,
  HeartPulse,
  Baby,
} from "lucide-react";
import {
  VACCINE_CATEGORY_LABELS,
  ADULT_IMMUNIZATION_SCHEDULE,
  KEPI_CHILDHOOD_SCHEDULE,
  DEFAULT_IMMUNIZATION_POLICY,
  type VaccineCategory,
} from "@/app/lib/vaccination-catalog";
import { useTenantBrand } from "@/app/components/TenantBrand";

export type PublicVaccineCard = {
  id: string;
  slug: string;
  name: string;
  antigen: string;
  category: string;
  description: string;
  diseasesPrevented: string[];
  priceKes: number | null;
  pharmacyAdministered: boolean;
  bookable: boolean;
  travelRelated: boolean;
  seasonLabel: string | null;
  seriesDoses: number;
  durationHint?: string | null;
};

export type PublicCampaignCard = {
  slug: string;
  title: string;
  theme: string;
  short: string;
  startDate: string;
  endDate: string | null;
  walkInDays: string | null;
  targetPopulation: string;
  vaccinesOffered: string[];
  dosesAdministered: number;
  targetDoses: number | null;
};

export function VaccinationHub({
  vaccines,
  campaigns,
  policyDisclaimer,
}: {
  vaccines: PublicVaccineCard[];
  campaigns: PublicCampaignCard[];
  policyDisclaimer?: string | null;
}) {
  const [filter, setFilter] = useState<"all" | "bookable" | "travel" | "info">("all");
  const [tab, setTab] = useState<"vaccines" | "schedules" | "safety" | "campaigns">("vaccines");
  const brand = useTenantBrand();

  const filtered = useMemo(() => {
    return vaccines.filter((v) => {
      if (filter === "bookable") return v.pharmacyAdministered && v.bookable;
      if (filter === "travel") return v.travelRelated;
      if (filter === "info") return !v.pharmacyAdministered;
      return true;
    });
  }, [vaccines, filter]);

  const administered = vaccines.filter((v) => v.pharmacyAdministered).length;

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Syringe, label: "Pharmacy-administered antigens", value: String(administered), hint: "Where locally authorised" },
          { icon: Clock, label: "Observation after every dose", value: "15 min", hint: "30 min if allergy history" },
          { icon: ThermometerSnowflake, label: "Cold-chain storage", value: "2–8°C", hint: "Monitored pharmaceutical fridge" },
          { icon: FileText, label: "Digital certificates", value: "Lot-traced", hint: "Portal immunisation card" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="clinical-num mt-3 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">{s.value}</p>
              <p className="mt-0.5 text-sm font-medium text-[var(--text-primary)]">{s.label}</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{s.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[var(--status-warning)] bg-[var(--status-warning-soft)] p-5 sm:p-6">
        <div className="flex gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
          <div className="max-w-[68ch]">
            <p className="text-sm font-semibold text-[var(--text-primary)]">Depends on local authorisation</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
              {policyDisclaimer || DEFAULT_IMMUNIZATION_POLICY.publicDisclaimer}{" "}
              {brand.name} records lot numbers, consent, and immuniser credentials for every dose given on site.
            </p>
          </div>
        </div>
      </div>

      <div
        data-lenis-prevent-horizontal
        className="flex flex-nowrap gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-x-visible"
        role="tablist"
        aria-label="Vaccination sections"
      >
        {(
          [
            ["vaccines", "Vaccines", Syringe],
            ["schedules", "Schedules", CalendarCheck],
            ["safety", "Safety & consent", ShieldCheck],
            ["campaigns", "Health campaigns", Megaphone],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition sm:min-h-10 sm:gap-2 sm:px-4 sm:text-sm ${
              tab === id
                ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {tab === "vaccines" && (
        <section>
          <div
            data-lenis-prevent-horizontal
            className="mb-4 flex flex-nowrap gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-x-visible"
          >
            {(
              [
                ["all", "All"],
                ["bookable", "Book on site"],
                ["travel", "Travel"],
                ["info", "Information / referral"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
                className={`min-h-9 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold transition sm:min-h-10 sm:px-4 ${
                  filter === id
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {filtered.map((v) => (
              <article
                key={v.slug}
                className="flex h-full flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)] transition hover:border-[var(--border-strong)] hover:shadow-[var(--elev-2)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                      {VACCINE_CATEGORY_LABELS[v.category as VaccineCategory] || v.category}
                      {v.seasonLabel ? ` · ${v.seasonLabel}` : ""}
                    </p>
                    <h3
                      className="mt-1 text-xl font-semibold text-[var(--text-primary)]"
                      style={{ fontFamily: "var(--font-display), serif" }}
                    >
                      {v.name}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{v.antigen}</p>
                  </div>
                  {v.priceKes != null && v.priceKes > 0 ? (
                    <span className="clinical-num shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-1 text-xs font-bold text-[var(--text-primary)]">
                      KES {v.priceKes.toLocaleString("en-KE")}
                    </span>
                  ) : v.pharmacyAdministered ? (
                    <span className="shrink-0 rounded-full bg-[var(--status-success-soft)] px-3 py-1 text-xs font-semibold text-[var(--status-success)]">
                      Campaign / MoH
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-[var(--bg-surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                      Info
                    </span>
                  )}
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">{v.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {v.diseasesPrevented.slice(0, 3).map((d) => (
                    <span
                      key={d}
                      className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]"
                    >
                      {d}
                    </span>
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/vaccinations/${v.slug}`}
                    className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
                  >
                    Vaccine information <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  {v.bookable && v.pharmacyAdministered && (
                    <Link
                      href={`/vaccinations/book?vaccine=${v.slug}`}
                      className="btn-primary ml-auto min-h-10 px-4 text-xs sm:min-h-11"
                    >
                      Book this vaccine
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === "schedules" && (
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)]">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display), serif" }}>
                Adult &amp; travel schedule
              </h3>
            </div>
            <ul className="mt-4 space-y-4">
              {ADULT_IMMUNIZATION_SCHEDULE.map((row) => (
                <li key={row.ageOrTrigger} className="border-b border-[var(--border-subtle)] pb-3 last:border-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">{row.ageOrTrigger}</p>
                  <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">{row.vaccines.join(" · ")}</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{row.note}</p>
                </li>
              ))}
            </ul>
            <TenantLink href="/vaccinations/schedule" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[var(--brand-primary)] hover:underline">
              Full schedule →
            </TenantLink>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)]">
            <div className="flex items-center gap-2">
              <Baby className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display), serif" }}>
                KEPI childhood schedule (information)
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              Childhood vaccines in Kenya are given at public immunisation / MCH clinics. Bring the mother-child booklet.
              We review overdue doses and refer — we do not replace KEPI.
            </p>
            <ul className="mt-4 space-y-3">
              {KEPI_CHILDHOOD_SCHEDULE.map((row) => (
                <li key={row.age} className="flex flex-col gap-1 border-b border-[var(--border-subtle)] pb-2.5 text-sm last:border-0 sm:flex-row sm:gap-3">
                  <span className="w-28 shrink-0 font-semibold text-[var(--brand-primary)]">{row.age}</span>
                  <span className="text-[var(--text-secondary)]">{row.vaccines.join(", ")}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {tab === "safety" && (
        <section className="grid gap-4 md:grid-cols-2">
          {[
            {
              icon: FileText,
              title: "Vaccine information + consent",
              body: "You receive a product-specific information sheet, complete a contraindication questionnaire, and sign consent (self, parent/guardian, or caregiver) before any dose.",
            },
            {
              icon: ShieldCheck,
              title: "Certified immunisers",
              body: "Only staff with current immunisation certificates, anaphylaxis training, and (where required) a supervising pharmacist may administer.",
            },
            {
              icon: Clock,
              title: "15-minute observation",
              body: "You stay on site after every injection. Tell us immediately about breathing difficulty, rash, dizziness, or swelling.",
            },
            {
              icon: Stethoscope,
              title: "AEFI reporting",
              body: "Unexpected reactions are documented with lot number and reported to PPB / disease surveillance when indicated.",
            },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)]">
                <Icon className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
                <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{c.body}</p>
              </div>
            );
          })}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)] md:col-span-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-[var(--brand-primary)]">
              <Info className="h-4 w-4" aria-hidden="true" /> When we will not vaccinate today
            </p>
            <ul className="mt-3 grid gap-2 text-sm text-[var(--text-secondary)] sm:grid-cols-2">
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" /> Previous anaphylaxis to the same vaccine</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" /> Moderate/severe acute illness with fever</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" /> Live vaccine in pregnancy (we refer)</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" /> Antigen not authorised for pharmacy administration</li>
            </ul>
          </div>
        </section>
      )}

      {tab === "campaigns" && (
        <section className="space-y-4">
          {campaigns.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center shadow-[var(--elev-1)]">
              <Megaphone className="mx-auto h-8 w-8 text-[var(--brand-primary)]" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">No public campaigns right now</p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Seasonal flu, outbreak, and awareness drives appear here when the pharmacy publishes them.
              </p>
            </div>
          ) : (
            campaigns.map((c) => {
              const progress =
                c.targetDoses && c.targetDoses > 0
                  ? Math.min(100, Math.round((c.dosesAdministered / c.targetDoses) * 100))
                  : null;
              return (
                <article
                  key={c.slug}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)] transition hover:border-[var(--border-strong)]"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                    {c.theme.replace(/_/g, " ")} · {c.targetPopulation}
                  </p>
                  <h3
                    className="mt-1 text-xl font-semibold text-[var(--text-primary)]"
                    style={{ fontFamily: "var(--font-display), serif" }}
                  >
                    {c.title}
                  </h3>
                  <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-[var(--text-secondary)]">{c.short}</p>
                  <p className="mt-3 text-xs text-[var(--text-tertiary)]">
                    {new Date(c.startDate).toLocaleDateString("en-KE")}
                    {c.endDate ? ` – ${new Date(c.endDate).toLocaleDateString("en-KE")}` : ""}
                    {c.walkInDays ? ` · Walk-ins: ${c.walkInDays}` : ""}
                  </p>
                  {progress != null && (
                    <div className="mt-3">
                      <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
                        <div className="h-full rounded-full bg-[var(--brand-primary)]" style={{ width: `${progress}%` }} />
                      </div>
                      <p className="clinical-num mt-1 text-xs text-[var(--text-secondary)]">
                        {c.dosesAdministered} of {c.targetDoses} target doses
                      </p>
                    </div>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {c.vaccinesOffered.map((slug) => (
                      <Link
                        key={slug}
                        href={`/vaccinations/book?vaccine=${slug}&campaign=${c.slug}`}
                        className="inline-flex min-h-11 items-center rounded-full bg-[var(--brand-soft)] px-4 text-xs font-semibold text-[var(--brand-primary)] hover:opacity-90"
                      >
                        Book {slug.replace(/-/g, " ")}
                      </Link>
                    ))}
                  </div>
                </article>
              );
            })
          )}
          <div className="flex flex-wrap gap-2.5 sm:gap-3">
            <TenantLink href="/preventive" className="btn-primary min-h-10 px-4 text-sm sm:min-h-11 sm:px-5">
              <HeartPulse className="h-4 w-4" aria-hidden="true" /> Preventive health &amp; education
            </TenantLink>
            <TenantLink href="/vaccinations/book" className="btn-ghost min-h-10 w-auto px-4 text-sm sm:min-h-11 sm:px-5">
              Book any vaccine
            </TenantLink>
          </div>
        </section>
      )}
    </div>
  );
}
