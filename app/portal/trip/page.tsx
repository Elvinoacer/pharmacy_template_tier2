import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/app/lib/auth";
import { requireOnboarded } from "@/app/lib/require-onboarded";
import { getRefillRadarForCustomer, RISK_META, isActionable } from "@/app/lib/services/refill-radar";
import { getTripPlan, type PharmacyTripOption } from "@/app/lib/services/trip-planner";
import { PortalShell } from "@/app/components/portal/PortalShell";
import { EmptyState } from "@/app/components/portal/PortalWidgets";
import { formatPrice } from "@/app/lib/format";
import { distanceLabel } from "@/app/lib/proximity";
import {
  Route,
  Pill,
  Store,
  Check,
  ArrowRight,
  Info,
  PackageX,
  PhoneCall,
} from "lucide-react";

export const metadata = { title: "One-trip planner" };

function daysLabel(daysRemaining: number | null): string {
  if (daysRemaining == null) return "Unknown";
  if (daysRemaining <= 0) return "Likely out";
  if (daysRemaining === 1) return "1 day left";
  return `${daysRemaining} days left`;
}

export default async function TripPlannerPage({
  searchParams,
}: {
  searchParams: Promise<{ rx?: string | string[]; auto?: string }>;
}) {
  const user = await getSessionUser();
  if (!user?.customerId) redirect("/login");
  await requireOnboarded();

  const sp = await searchParams;
  const selected =
    sp.rx == null ? [] : Array.isArray(sp.rx) ? sp.rx : [sp.rx];

  const radar = await getRefillRadarForCustomer(user.customerId);

  // Auto mode (from the dashboard radar): load the at-risk items pre-selected.
  if (selected.length === 0 && sp.auto === "1" && radar.actionableIds.length > 0) {
    const params = new URLSearchParams();
    for (const id of radar.actionableIds) params.append("rx", id);
    redirect(`/portal/trip?${params.toString()}`);
  }

  const planning = selected.length > 0;
  const plan = planning ? await getTripPlan(user.customerId, selected) : null;

  const knownIds = new Set(radar.items.map((i) => i.prescriptionId));
  const invalidSelection = planning && selected.filter((id) => !knownIds.has(id)).length === selected.length;

  return (
    <PortalShell
      user={user}
      title="One-trip planner"
      subtitle="See which pharmacy can fill all your medicines in a single trip — before you leave home."
      actions={
        planning ? (
          <Link href="/portal/trip" className="btn-admin min-h-11">
            <Route className="h-4 w-4" /> Change medicines
          </Link>
        ) : undefined
      }
    >
      <div className="mx-auto w-full max-w-[1100px] min-w-0 space-y-6">
        {/* Step 1 — pick medicines (or the summary when a plan is showing) */}
        {!planning && (
          <section className="card-premium p-4 sm:p-6">
            <div className="mb-4 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                <Route className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[var(--text-primary)]">Check medicines before you travel</h2>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  We check live stock across every listed pharmacy, rank them by how many of your
                  medicines they have, and show the total cost. Same active ingredient (brand ↔
                  generic) counts too — a pharmacist can dispense it the same way.
                </p>
              </div>
            </div>

            {radar.items.length === 0 ? (
              <EmptyState
                icon={Pill}
                title="No active prescriptions yet"
                description="Once a pharmacy adds your prescriptions, you can plan a single trip for all of them."
                action={
                  <Link href="/portal/prescriptions" className="btn-primary min-h-11">
                    View prescriptions
                  </Link>
                }
              />
            ) : (
              <form method="get" action="/portal/trip" className="space-y-4">
                <fieldset>
                  <legend className="sr-only">Medicines to include in the trip</legend>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {radar.items.map((item) => {
                      const meta = RISK_META[item.risk];
                      return (
                        <li key={item.prescriptionId}>
                          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-white p-3 transition hover:border-[var(--brand-primary)]">
                            <input
                              type="checkbox"
                              name="rx"
                              value={item.prescriptionId}
                              defaultChecked={isActionable(item)}
                              className="mt-1 h-4 w-4 shrink-0 accent-[var(--brand-primary)]"
                            />
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">
                                {item.medicineName}
                              </span>
                              <span className="mt-0.5 block text-sm text-[var(--text-secondary)]">
                                {daysLabel(item.daysRemaining)}
                                {item.dosage ? ` · ${item.dosage}` : ""}
                              </span>
                              <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${meta.chip}`}>
                                {meta.label}
                              </span>
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </fieldset>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-[var(--text-secondary)]">
                    At-risk medicines are pre-selected — untick any you already have.
                  </p>
                  <button type="submit" className="btn-primary min-h-11 justify-center">
                    <Route className="h-4 w-4" /> Plan my trip
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {planning && plan && invalidSelection && (
          <section className="card-premium p-4 sm:p-6">
            <EmptyState
              icon={Pill}
              title="That selection is no longer active"
              description="Prescriptions change. Go back and pick the medicines you need from your current list."
              action={
                <Link href="/portal/trip" className="btn-primary min-h-11">
                  Choose medicines
                </Link>
              }
            />
          </section>
        )}

        {/* Step 2 — the plan */}
        {planning && plan && !invalidSelection && (
          <>
            {plan.options.length === 0 ? (
              <section className="card-premium p-4 sm:p-6">
                <EmptyState
                  icon={PackageX}
                  title="No listed pharmacy stocks these right now"
                  description="None of the publicly listed pharmacies currently report stock for your selection. Your own pharmacy may still be able to order it — give them a call."
                  action={
                    <Link href="/portal/pharmacies" className="btn-primary min-h-11">
                      Find pharmacy contacts
                    </Link>
                  }
                />
              </section>
            ) : (
              <>
                {/* Best two-stop plan, when no single pharmacy covers everything */}
                {plan.twoStop && (
                  <section className="rounded-2xl border-2 border-[var(--brand-primary)] bg-[var(--brand-soft)] p-4 sm:p-6">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-[var(--brand-on-primary)]">
                        <Route className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-[var(--text-primary)]">
                          No single pharmacy has everything — but two stops do
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-[#29473c]">
                          {plan.twoStop.stops[0].pharmacy.name} covers {plan.twoStop.stops[0].coveredCount}{" "}
                          of your medicines and {plan.twoStop.stops[1].pharmacy.name} covers{" "}
                          {plan.twoStop.stops[1].matches.filter(
                            (m) => !plan.twoStop!.stops[0].matches.some((s) => s.prescriptionId === m.prescriptionId),
                          ).length}{" "}
                          more — {plan.twoStop.coveredCount} of {plan.twoStop.totalItems} in total.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {plan.twoStop.stops.map((stop, idx) => (
                            <Link
                              key={stop.pharmacy.id}
                              href={`#pharmacy-${stop.pharmacy.id}`}
                              className="inline-flex min-h-11 items-center gap-1 rounded-full bg-white px-3 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
                            >
                              <Store className="h-3.5 w-3.5" /> Stop {idx + 1}: {stop.pharmacy.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* Ranked pharmacy options */}
                <section aria-label="Pharmacies ranked by how much of your list they stock" className="space-y-4">
                  <h2 className="text-base font-bold text-[var(--text-primary)]">
                    Pharmacies that can fill your list
                  </h2>
                  {plan.options.slice(0, 5).map((option, idx) => (
                    <PharmacyOptionCard key={option.pharmacy.id} option={option} rank={idx + 1} />
                  ))}
                </section>

                {/* Honest leftovers */}
                {(plan.unstocked.length > 0 || plan.unmatched.length > 0) && (
                  <section className="card-premium p-4 sm:p-6">
                    <div className="mb-3 flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                        <Info className="h-5 w-5" />
                      </span>
                      <div>
                        <h2 className="text-base font-bold text-[var(--text-primary)]">Not covered by the plans above</h2>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          These medicines need a phone call — stock checkers can&apos;t see them yet.
                        </p>
                      </div>
                    </div>
                    <ul className="space-y-2">
                      {plan.unstocked.map((item) => (
                        <li
                          key={item.prescriptionId}
                          className="flex flex-col justify-between gap-2 rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-3 sm:flex-row sm:items-center"
                        >
                          <span className="text-sm font-semibold text-[var(--text-primary)]">{item.medicineName}</span>
                          <span className="text-sm text-[var(--text-secondary)]">
                            Not reported in stock anywhere — ask your pharmacy to order it.
                          </span>
                        </li>
                      ))}
                      {plan.unmatched.map((item) => (
                        <li
                          key={item.prescriptionId}
                          className="flex flex-col justify-between gap-2 rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-3 sm:flex-row sm:items-center"
                        >
                          <span className="text-sm font-semibold text-[var(--text-primary)]">{item.medicineName}</span>
                          <span className="text-sm text-[var(--text-secondary)]">
                            No catalogue match yet — bring your prescription and confirm by phone.
                          </span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/portal/pharmacies"
                      className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
                    >
                      <PhoneCall className="h-4 w-4" /> Find pharmacy phone numbers
                    </Link>
                  </section>
                )}
              </>
            )}
          </>
        )}
      </div>
    </PortalShell>
  );
}

function PharmacyOptionCard({ option, rank }: { option: PharmacyTripOption; rank: number }) {
  const allCovered = option.coveredCount === option.totalItems && option.totalItems > 0;
  return (
    <article
      id={`pharmacy-${option.pharmacy.id}`}
      className={`card-premium min-w-0 p-4 sm:p-6 ${allCovered ? "border-2 border-[var(--brand-primary)]" : ""}`}
    >
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {rank === 1 && (
              <span className="rounded-full bg-[var(--brand-primary)] px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-[var(--brand-on-primary)]">
                Best match
              </span>
            )}
            <h3 className="text-base font-bold text-[var(--text-primary)] sm:text-lg">{option.pharmacy.name}</h3>
            {option.pharmacy.city && (
              <span className="text-sm text-[var(--text-secondary)]">{option.pharmacy.city}</span>
            )}
          </div>
          <p className="mt-1 text-sm font-semibold text-[var(--brand-primary)]">
            {option.coveredCount} of {option.totalItems} medicines available
            {distanceLabel(option.distanceKm) ? ` · ${distanceLabel(option.distanceKm)}` : ""}
            {option.totalPrice > 0 ? ` · KSh ${formatPrice(option.totalPrice)} total` : ""}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Link
            href={`/pharmacies/${option.pharmacy.slug}`}
            className="btn-admin min-h-11 justify-center"
          >
            <Store className="h-4 w-4" /> Pharmacy details
          </Link>
        </div>
      </div>

      {/* Coverage bar */}
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#e6ede9]">
        <div
          className="h-full rounded-full bg-[var(--brand-primary)] transition-[width]"
          style={{ width: `${Math.max(option.coveragePct, 4)}%` }}
        />
      </div>

      {/* Per-medicine stock */}
      <ul className="mt-4 space-y-2">
        {option.matches.map((match) => (
          <li
            key={match.prescriptionId}
            className="flex flex-col justify-between gap-2 rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-3 sm:flex-row sm:items-center"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{match.medicineName}</p>
              <p className="text-sm text-[var(--text-secondary)]">
                {match.kind === "exact" ? (
                  <>In stock · KSh {formatPrice(match.price)}</>
                ) : (
                  <>
                    Same active ingredient as <strong>{match.listingName}</strong> · KSh {formatPrice(match.price)}
                  </>
                )}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href={match.listingHref}
                className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:underline"
              >
                View listing
              </Link>
              <Link
                href={`/portal/refills/new?prescriptionId=${match.prescriptionId}`}
                className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-[var(--brand-primary)] px-3 text-sm font-semibold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
              >
                <Pill className="h-3.5 w-3.5" /> Request refill
              </Link>
            </div>
          </li>
        ))}
        {option.missing.map((item) => (
          <li
            key={item.prescriptionId}
            className="flex flex-col justify-between gap-2 rounded-xl border border-dashed border-[#dbe5df] px-3 py-3 sm:flex-row sm:items-center"
          >
            <p className="text-sm font-semibold text-[var(--text-primary)]">{item.medicineName}</p>
            <p className="text-sm text-[var(--text-tertiary)]">Not stocked here</p>
          </li>
        ))}
      </ul>

      {option.substituteCount > 0 && (
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          <Check className="mr-1 inline h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden />
          Substitutions are the same active ingredient — a pharmacist can dispense them exactly the
          same way. Ask at the counter if you prefer your usual brand.
        </p>
      )}
      {allCovered && option.missing.length === 0 && (
        <p className="mt-3 flex items-center gap-1 text-sm font-semibold text-[var(--brand-primary)]">
          <Check className="h-4 w-4" aria-hidden /> Everything on your list is available here in one stop.
          <ArrowRight className="h-4 w-4" aria-hidden />
        </p>
      )}
    </article>
  );
}
