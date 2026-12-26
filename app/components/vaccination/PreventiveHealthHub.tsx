"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useTenantSlug } from "../TenantLink";
import {
  bookCounsellingAction,
  type VaccinationActionState,
} from "@/app/actions/vaccination";
import { toast } from "@/app/components/Toaster";
import {
  COUNSELLING_TOPICS,
  PUBLIC_HEALTH_EDUCATION,
} from "@/app/lib/vaccination-catalog";
import {
  BookOpen,
  CheckCircle2,
  HeartPulse,
  Loader2,
  Megaphone,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

const fieldClass =
  "mt-1.5 min-h-12 w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-soft)] md:text-sm";

export function PreventiveHealthHub({
  campaigns,
  defaultName = "",
  defaultPhone = "",
  pharmacySlug: pharmacySlugProp,
  pharmacies = [],
}: {
  campaigns: Array<{
    slug: string;
    title: string;
    theme: string;
    short: string;
    startDate: string;
    endDate: string | null;
    walkInDays: string | null;
    targetPopulation: string;
  }>;
  defaultName?: string;
  defaultPhone?: string;
  pharmacySlug?: string;
  pharmacies?: Array<{ slug: string; name: string; city?: string | null }>;
}) {
  const tenantSlug = useTenantSlug();
  const activeSlug = pharmacySlugProp || tenantSlug || "";
  const [tab, setTab] = useState<"counselling" | "campaigns" | "education">("counselling");
  const [topic, setTopic] = useState(COUNSELLING_TOPICS[0]?.slug || "immunization_education");
  const [state, formAction, pending] = useActionState(bookCounsellingAction, {} as VaccinationActionState);

  useEffect(() => {
    if (state?.success) toast.success(state.success);
    if (state?.error) toast.error(state.error);
  }, [state]);

  const selected = COUNSELLING_TOPICS.find((t) => t.slug === topic) || COUNSELLING_TOPICS[0];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: MessageCircle, title: "Preventive counselling", body: "Travel, cessation, heart risk, malaria, immunisation education — 20–30 minutes with a pharmacist." },
          { icon: Megaphone, title: "Health campaigns", body: "Flu season, outbreak response, diabetes month, and community education drives." },
          { icon: BookOpen, title: "Public-health education", body: "Plain-language articles on vaccines, AEFI, travel, and year-round prevention." },
        ].map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.title}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)]"
            >
              <Icon className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">{c.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">{c.body}</p>
            </div>
          );
        })}
      </div>

      <div
        data-lenis-prevent-horizontal
        className="flex flex-nowrap gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-x-visible"
        role="tablist"
        aria-label="Preventive health sections"
      >
        {(
          [
            ["counselling", "Counselling", HeartPulse],
            ["campaigns", "Campaigns", Megaphone],
            ["education", "Education", BookOpen],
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
            <Icon className="h-4 w-4" aria-hidden="true" /> {label}
          </button>
        ))}
      </div>

      {tab === "counselling" && (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3">
            {COUNSELLING_TOPICS.map((t) => (
              <button
                key={t.slug}
                type="button"
                aria-pressed={topic === t.slug}
                onClick={() => setTopic(t.slug)}
                className={`min-h-16 w-full rounded-2xl border p-4 text-left transition ${
                  topic === t.slug
                    ? "border-[var(--brand-primary)] bg-[var(--brand-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]"
                }`}
              >
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{t.summary}</p>
                <p className="mt-2 text-xs font-semibold text-[var(--brand-primary)]">{t.durationMinutes} minutes</p>
              </button>
            ))}
          </div>

          <div className="h-fit rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-6 lg:sticky lg:top-28">
            {state?.success ? (
              <div role="status" aria-live="polite">
                <CheckCircle2 className="h-8 w-8 text-[var(--status-success)]" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">{state.success}</p>
              </div>
            ) : (
              <>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">Book a session</p>
                <h3
                  className="mt-1 text-lg font-semibold text-[var(--text-primary)]"
                  style={{ fontFamily: "var(--font-display), serif" }}
                >
                  {selected.title}
                </h3>
                <ul className="mt-3 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {selected.goals.map((g) => (
                    <li key={g} className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" /> {g}
                    </li>
                  ))}
                </ul>

                <form action={formAction} className="mt-5 space-y-4">
                  <input type="hidden" name="topic" value={topic} />
                  <input type="hidden" name="format" value="in_person" />
                  {activeSlug ? (
                    <input type="hidden" name="pharmacySlug" value={activeSlug} />
                  ) : (
                    <label className="block text-sm">
                      <span className="font-semibold text-[var(--text-primary)]">Select pharmacy *</span>
                      <select
                        name="pharmacySlug"
                        required
                        defaultValue=""
                        className={fieldClass}
                      >
                        <option value="" disabled>
                          Choose your local pharmacy
                        </option>
                        {pharmacies.map((p) => (
                          <option key={p.slug} value={p.slug}>
                            {p.name} {p.city ? `(${p.city})` : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className="block text-sm">
                    <span className="font-semibold text-[var(--text-primary)]">Your name *</span>
                    <input
                      name="patientName"
                      required
                      autoComplete="name"
                      defaultValue={defaultName}
                      className={fieldClass}
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-[var(--text-primary)]">Phone *</span>
                    <input
                      name="patientPhone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      defaultValue={defaultPhone}
                      placeholder="07XX XXX XXX"
                      className={fieldClass}
                    />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block text-sm">
                      <span className="font-semibold text-[var(--text-primary)]">Preferred date</span>
                      <input type="date" name="preferredDate" className={fieldClass} />
                    </label>
                    <label className="block text-sm">
                      <span className="font-semibold text-[var(--text-primary)]">Time</span>
                      <input name="preferredTime" placeholder="10:00" className={fieldClass} />
                    </label>
                  </div>
                  <label className="block text-sm">
                    <span className="font-semibold text-[var(--text-primary)]">What would you like to cover?</span>
                    <textarea name="notes" rows={3} className={fieldClass} />
                  </label>

                  {state?.error && (
                    <p role="alert" className="rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
                      {state.error}
                    </p>
                  )}

                  <button type="submit" disabled={pending} className="btn-primary min-h-[42px] w-full justify-center text-sm sm:min-h-11">
                    {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <MessageCircle className="h-4 w-4" aria-hidden="true" />}
                    {pending ? "Sending…" : "Request counselling"}
                  </button>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    Counselling is education and support, not a diagnosis or a prescription. Scope follows local pharmacy rules.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {tab === "campaigns" && (
        <div className="space-y-4">
          {campaigns.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center text-sm text-[var(--text-secondary)] shadow-[var(--elev-1)]">
              No active public-health campaigns. Seasonal flu and outbreak drives will appear here.
            </div>
          ) : (
            campaigns.map((c) => (
              <article
                key={c.slug}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)] transition hover:border-[var(--border-strong)]"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                  {c.theme} · {c.targetPopulation}
                </p>
                <h3
                  className="mt-1 text-xl font-semibold text-[var(--text-primary)]"
                  style={{ fontFamily: "var(--font-display), serif" }}
                >
                  {c.title}
                </h3>
                <p className="mt-2 max-w-[68ch] text-sm text-[var(--text-secondary)]">{c.short}</p>
                <p className="mt-2 text-xs text-[var(--text-tertiary)]">
                  {new Date(c.startDate).toLocaleDateString("en-KE")}
                  {c.endDate ? ` – ${new Date(c.endDate).toLocaleDateString("en-KE")}` : ""}
                  {c.walkInDays ? ` · ${c.walkInDays}` : ""}
                </p>
                <Link href="/vaccinations" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[var(--brand-primary)] hover:underline">
                  See vaccines in this campaign →
                </Link>
              </article>
            ))
          )}
        </div>
      )}

      {tab === "education" && (
        <div className="grid gap-5 md:grid-cols-2">
          {PUBLIC_HEALTH_EDUCATION.map((a) => (
            <article
              key={a.slug}
              id={a.slug}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)]"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                {a.category} · {a.readTime}
              </p>
              <h3
                className="mt-2 text-lg font-semibold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display), serif" }}
              >
                {a.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{a.excerpt}</p>
              <ul className="mt-4 space-y-2">
                {a.points.map((p) => (
                  <li key={p} className="flex gap-2 text-sm text-[var(--text-secondary)]">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
