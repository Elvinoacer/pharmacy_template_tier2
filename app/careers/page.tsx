import type { Metadata } from "next";
import {
  ArrowDownRight,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  MapPin,
} from "lucide-react";
import {
  AtmosphericCanvas,
  GlimmerCard,
  ScrollProgressRail,
} from "@/app/components/motion";
import CareerForm from "../components/CareerForm";
import PageHero from "../components/PageHero";
import { platform } from "../lib/data";
import { getStorefrontView } from "@/app/lib/services/storefront-content";
import { getPlatformCareers } from "@/app/lib/services/platform-careers";

export const metadata: Metadata = {
  title: "Careers",
  description: `Join the ${platform.name} pharmacy and health technology team — open roles across Kenya.`,
  alternates: { canonical: "/careers" },
};

export default async function CareersPage() {
  const [view, platformJobs] = await Promise.all([
    getStorefrontView().catch(() => null),
    getPlatformCareers(true),
  ]);

  const pharmacy = view && view.status === "active" ? view.resolved : null;
  const roles = platformJobs.map((job) => ({ id: job.id, title: job.title }));

  const heading = pharmacy
    ? `Careers at ${pharmacy.name}`
    : "Join our healthcare & technology team";

  const description = pharmacy
    ? `Build community pharmacy care with ${pharmacy.name}.`
    : "Help expand trusted pharmacy care across Kenya.";

  const contactEmail =
    pharmacy?.careersEmail || pharmacy?.email || platform.email;

  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <AtmosphericCanvas variant="subtle" />
      <ScrollProgressRail />
      <div className="relative z-10">
        <PageHero
          eyebrow="Careers"
          title={heading}
          description={description}
          crumbs={[{ label: "Careers" }]}
        />

        <section className="px-4 pb-10 sm:px-6 sm:pb-16">
          <div className="mx-auto grid w-full max-w-6xl gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)] lg:items-start lg:gap-8">
            <div className="min-w-0 space-y-4 sm:space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
                    Open positions
                  </p>
                  <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                    {platformJobs.length}{" "}
                    {platformJobs.length === 1 ? "role" : "roles"} currently listed
                  </p>
                </div>
                <BriefcaseBusiness
                  className="h-5 w-5 shrink-0 text-[var(--brand-primary)]"
                  aria-hidden="true"
                />
              </div>

              {platformJobs.map((job) => (
                <GlimmerCard
                  as="article"
                  key={job.id}
                  id={job.id}
                  className="min-w-0 scroll-mt-28"
                >
                  <div className="p-4 sm:p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex min-h-7 items-center rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                        {job.type}
                      </span>
                      <span className="inline-flex min-w-0 items-center gap-1 text-xs text-[var(--text-secondary)]">
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]"
                          aria-hidden="true"
                        />
                        <span className="break-words">{job.location}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                        <Clock3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Posted {job.posted}
                      </span>
                    </div>

                    <h2
                      className="mt-3 break-words text-lg font-semibold leading-snug text-[var(--text-primary)] sm:text-xl"
                      style={{ fontFamily: "var(--font-display), Georgia, serif" }}
                    >
                      {job.title}
                    </h2>
                    <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                      {job.summary}
                    </p>

                    {job.requirements && job.requirements.length > 0 && (
                      <div className="mt-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 sm:p-4">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-primary)]">
                          Requirements
                        </h3>
                        <ul className="mt-2 space-y-1.5 sm:mt-2.5 sm:space-y-2">
                          {job.requirements.map((requirement) => (
                            <li
                              key={requirement}
                              className="flex min-w-0 items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                            >
                              <CheckCircle2
                                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                                aria-hidden="true"
                              />
                              <span className="min-w-0 break-words">
                                {requirement}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <a
                      href="#apply"
                      className="afyvia-focus-ring afyvia-tactile mt-4 inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--brand-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
                    >
                      Apply for this role
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </GlimmerCard>
              ))}

              {platformJobs.length === 0 && (
                <div className="rounded-[var(--radius-xl)] border border-dashed border-[var(--border-control)] bg-[var(--bg-surface)] p-5 text-center sm:p-8">
                  <BriefcaseBusiness
                    className="mx-auto h-8 w-8 text-[var(--brand-primary)]"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                    No open roles right now
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                    We are always glad to hear from licensed pharmacy professionals
                    and engineers. Submit a general application and we will reach
                    out when a suitable role opens.
                  </p>
                </div>
              )}
            </div>

            <aside
              id="apply"
              className="min-w-0 scroll-mt-28 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] sm:p-7 lg:sticky lg:top-28"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
                Application
              </p>
              <h2
                className="mt-1.5 text-xl font-semibold text-[var(--text-primary)] sm:mt-2 sm:text-2xl"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Apply now
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Upload your CV and choose the role that interests you. Applications
                are reviewed directly by hiring managers.
              </p>
              <div className="relative mt-5 min-w-0">
                <CareerForm
                  roles={roles}
                  pharmacySlug={pharmacy?.slug ?? undefined}
                />
              </div>
              <p className="mt-5 break-words border-t border-[var(--border-subtle)] pt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                Prefer email? Send your CV to{" "}
                <a
                  href={`mailto:${contactEmail}?subject=Careers`}
                  className="break-all font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
                >
                  {contactEmail}
                </a>
                .
              </p>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}
