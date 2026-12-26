"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import ImageUploadField from "@/app/components/admin/ImageUploadField";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Pill,
  ShieldCheck,
  Stethoscope,
  Store,
} from "lucide-react";
import {
  deferSetupMedicinesAction,
  deferSetupServicesAction,
  saveSetupHoursAction,
  saveSetupProfileAction,
  saveSetupServiceAction,
} from "@/app/actions/pharmacy-setup";
import { SetupMedicineSearch } from "@/app/admin/setup/SetupMedicineSearch";
import type { PharmacyOnboardingSnapshot } from "@/app/lib/services/pharmacy-onboarding-journey";
import styles from "@/app/components/onboard/OnboardSurface.module.css";
import polish from "@/app/components/onboard/OnboardFormPolish.module.css";

type SavedHourEntry = { day: string; time: string };

type Props = {
  snapshot: PharmacyOnboardingSnapshot;
  initialStep?: "hours" | "medicines" | "services" | "profile";
  initialError?: string;
  initialHours?: SavedHourEntry[];
};

function to24Hour(clock: string): string {
  const trimmed = clock.trim();
  if (/^\d{2}:\d{2}$/.test(trimmed)) return trimmed;
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(trimmed);
  if (!match) return "";
  let hours = Number(match[1]);
  const minutes = match[2];
  const meridiem = match[3].toUpperCase();
  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;
  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

function parseSavedRange(entry?: SavedHourEntry): { open: string; close: string } | null {
  if (!entry) return null;
  const value = entry.time.trim();
  if (!value || value.toLowerCase() === "closed") return { open: "", close: "" };
  const parts = value.split(/\s*[–-]\s*/);
  if (parts.length !== 2) return null;
  const open = to24Hour(parts[0]);
  const close = to24Hour(parts[1]);
  if (!open || !close) return null;
  return { open, close };
}

function findHours(hours: SavedHourEntry[] | undefined, matcher: RegExp) {
  if (!hours?.length) return null;
  const found = hours.find((h) => matcher.test(h.day));
  return parseSavedRange(found);
}

export function PharmacySetupStep({
  snapshot,
  initialStep,
  initialError,
  initialHours,
}: Props) {
  const pharmacy = snapshot.pharmacy;
  const setup = snapshot.setup;

  const savedWeekday = useMemo(() => findHours(initialHours, /mon/i), [initialHours]);
  const savedSaturday = useMemo(() => findHours(initialHours, /sat/i), [initialHours]);
  const savedSunday = useMemo(() => findHours(initialHours, /sun/i), [initialHours]);

  const [weekdayOpen, setWeekdayOpen] = useState(savedWeekday?.open ?? "08:00");
  const [weekdayClose, setWeekdayClose] = useState(savedWeekday?.close ?? "20:00");
  const [saturdayOpen, setSaturdayOpen] = useState(savedSaturday?.open ?? "09:00");
  const [saturdayClose, setSaturdayClose] = useState(savedSaturday?.close ?? "18:00");
  const [sundayOpen, setSundayOpen] = useState(savedSunday?.open ?? "");
  const [sundayClose, setSundayClose] = useState(savedSunday?.close ?? "");
  const [about, setAbout] = useState(pharmacy?.description || "");
  const [tagline, setTagline] = useState(pharmacy?.tagline || "");

  if (!pharmacy) return null;

  const hoursOk = setup?.hoursOk ?? false;
  const medicinesOk = setup?.medicinesOk ?? false;
  const servicesOk = setup?.servicesOk ?? false;
  const profileOk = setup?.profileOk ?? false;

  const defaultStep = !hoursOk
    ? "hours"
    : !medicinesOk
      ? "medicines"
      : !servicesOk
        ? "services"
        : "profile";

  const activeSubStep = initialStep || defaultStep;

  function applyStandardKenyaHours() {
    setWeekdayOpen("08:00");
    setWeekdayClose("20:00");
    setSaturdayOpen("08:00");
    setSaturdayClose("20:00");
    setSundayOpen("");
    setSundayClose("");
  }

  return (
    <div className={`${styles.form} ${polish.wizardShell}`}>
      <div className={polish.topline}>
        <span className={polish.stepPill}>Step 5 of 5 · Storefront Setup</span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--status-success)_35%,transparent)] bg-[var(--status-success-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--status-success)]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Pharmacy Verified
        </span>
      </div>

      <header className={`${styles.formHead} ${polish.heading}`}>
        <h2>Prepare your digital storefront</h2>
        <p>
          Your verification is approved. Prepare your opening hours, catalogue, and services for patients.
        </p>
      </header>

      {initialError ? (
        <p className={`${styles.alert} ${styles.alertError} mb-4`} role="alert">
          {initialError}
        </p>
      ) : null}

      {/* Setup step tabs */}
      <div className="mb-5 grid grid-cols-4 gap-1.5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-1.5 text-center text-xs">
        <Link
          href={`/onboard?stage=setup&setupStep=hours&pharmacyId=${pharmacy.id}`}
          className={`rounded-[var(--radius-md)] p-2 transition-colors ${
            activeSubStep === "hours"
              ? "bg-[var(--brand-soft)] font-bold text-[var(--brand-primary)]"
              : hoursOk
                ? "font-medium text-[var(--status-success)]"
                : "text-[var(--text-secondary)]"
          }`}
        >
          <Clock3 className="mx-auto mb-1 h-4 w-4" aria-hidden="true" />
          <span>Hours</span>
        </Link>
        <Link
          href={`/onboard?stage=setup&setupStep=medicines&pharmacyId=${pharmacy.id}`}
          className={`rounded-[var(--radius-md)] p-2 transition-colors ${
            activeSubStep === "medicines"
              ? "bg-[var(--brand-soft)] font-bold text-[var(--brand-primary)]"
              : medicinesOk
                ? "font-medium text-[var(--status-success)]"
                : "text-[var(--text-secondary)]"
          }`}
        >
          <Pill className="mx-auto mb-1 h-4 w-4" aria-hidden="true" />
          <span>Medicines</span>
        </Link>
        <Link
          href={`/onboard?stage=setup&setupStep=services&pharmacyId=${pharmacy.id}`}
          className={`rounded-[var(--radius-md)] p-2 transition-colors ${
            activeSubStep === "services"
              ? "bg-[var(--brand-soft)] font-bold text-[var(--brand-primary)]"
              : servicesOk
                ? "font-medium text-[var(--status-success)]"
                : "text-[var(--text-secondary)]"
          }`}
        >
          <Stethoscope className="mx-auto mb-1 h-4 w-4" aria-hidden="true" />
          <span>Services</span>
        </Link>
        <Link
          href={`/onboard?stage=setup&setupStep=profile&pharmacyId=${pharmacy.id}`}
          className={`rounded-[var(--radius-md)] p-2 transition-colors ${
            activeSubStep === "profile"
              ? "bg-[var(--brand-soft)] font-bold text-[var(--brand-primary)]"
              : profileOk
                ? "font-medium text-[var(--status-success)]"
                : "text-[var(--text-secondary)]"
          }`}
        >
          <Store className="mx-auto mb-1 h-4 w-4" aria-hidden="true" />
          <span>Profile</span>
        </Link>
      </div>

      {/* 1. Hours Sub-Step */}
      {activeSubStep === "hours" ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
              <Clock3 className="h-4 w-4" aria-hidden="true" />
              <span>Storefront Hours</span>
            </div>
            <button
              type="button"
              onClick={applyStandardKenyaHours}
              className={polish.prefillBtn}
            >
              Standard Kenya hours (Mon–Sat, 8:00 AM–8:00 PM)
            </button>
          </div>

          <form action={saveSetupHoursAction} className="space-y-3">
            <input type="hidden" name="source" value="onboard" />
            <input type="hidden" name="pharmacyId" value={pharmacy.id} />

            {[
              {
                label: "Monday – Friday",
                key: "weekday",
                open: weekdayOpen,
                close: weekdayClose,
                setOpen: setWeekdayOpen,
                setClose: setWeekdayClose,
              },
              {
                label: "Saturday",
                key: "saturday",
                open: saturdayOpen,
                close: saturdayClose,
                setOpen: setSaturdayOpen,
                setClose: setSaturdayClose,
              },
              {
                label: "Sunday",
                key: "sunday",
                open: sundayOpen,
                close: sundayClose,
                setOpen: setSundayOpen,
                setClose: setSundayClose,
              },
            ].map((row) => (
              <div
                key={row.key}
                className="grid gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 sm:grid-cols-[1fr_8rem_8rem] sm:items-center"
              >
                <span className="text-xs font-bold text-[var(--text-primary)]">{row.label}</span>
                <label className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  Open
                  <input
                    type="time"
                    name={`${row.key}Open`}
                    value={row.open}
                    onChange={(e) => row.setOpen(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
                  />
                </label>
                <label className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  Close
                  <input
                    type="time"
                    name={`${row.key}Close`}
                    value={row.close}
                    onChange={(e) => row.setClose(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
                  />
                </label>
              </div>
            ))}

            <p className="text-xs text-[var(--text-tertiary)]">
              Leave weekend times blank if the pharmacy is closed on those days.
            </p>

            <div className={`${styles.actions} ${polish.actionsBar} mt-4`}>
              <button
                type="submit"
                className={`btn-primary justify-center ${polish.primaryAction}`}
              >
                Save &amp; continue to medicines <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>
      ) : null}

      {/* 2. Medicines Sub-Step */}
      {activeSubStep === "medicines" ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
              <Pill className="h-4 w-4" aria-hidden="true" />
              <span>Medicine Catalogue (Optional now)</span>
            </div>
            {setup && setup.counts.medicines > 0 ? (
              <span className="text-xs font-bold text-[var(--status-success)]">
                {setup.counts.medicines} medicine{setup.counts.medicines === 1 ? "" : "s"} added
              </span>
            ) : null}
          </div>

          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Add medicines you already stock from the shared library — photos come with them — or add them after launch. The free plan includes 5 public listings.
          </p>

          {setup && setup.counts.medicines > 0 ? (
            <div className="rounded-[var(--radius-lg)] border border-[color-mix(in_srgb,var(--status-success)_35%,transparent)] bg-[var(--status-success-soft)] p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-[var(--status-success)]">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> {setup.counts.medicines} medicine(s) ready on your public storefront
              </p>
              <div className="mt-3">
                <Link
                  href={`/onboard?stage=setup&setupStep=services&pharmacyId=${pharmacy.id}`}
                  className="btn-primary inline-flex items-center gap-2 px-4 text-xs"
                >
                  Continue to services <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : null}

          <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
            <SetupMedicineSearch />
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3 sm:flex-row">
            <span className="text-xs text-[var(--text-secondary)]">No medicines to add right now?</span>
            <form action={deferSetupMedicinesAction}>
              <input type="hidden" name="source" value="onboard" />
              <input type="hidden" name="pharmacyId" value={pharmacy.id} />
              <button
                type="submit"
                className="btn-ghost inline-flex min-h-10 items-center gap-1.5 border border-[var(--border-control)] px-4 text-xs"
              >
                I’ll add medicines later <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      ) : null}

      {/* 3. Services Sub-Step */}
      {activeSubStep === "services" ? (
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
            <Stethoscope className="h-4 w-4" aria-hidden="true" />
            <span>Care &amp; Services</span>
          </div>

          <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Add a service now or after launch
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              Keep it simple: name the service, explain what the patient gets, and choose whether it can be booked online. You can add more details later from the pharmacy workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <form action={deferSetupServicesAction}>
              <input type="hidden" name="source" value="onboard" />
              <input type="hidden" name="pharmacyId" value={pharmacy.id} />
              <button type="submit" className="btn-ghost min-h-10 border border-[var(--border-control)] px-4 text-xs">
                I’ll add services later
              </button>
            </form>
            {setup && setup.counts.services > 0 ? (
              <Link
                href={`/onboard?stage=setup&setupStep=profile&pharmacyId=${pharmacy.id}`}
                className="btn-primary inline-flex min-h-10 items-center gap-2 px-4 text-xs"
              >
                Continue with existing services <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          <form action={saveSetupServiceAction} className="space-y-4">
            <input type="hidden" name="source" value="onboard" />
            <input type="hidden" name="pharmacyId" value={pharmacy.id} />

            <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:p-5">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Service details</h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  This is what patients will read before they decide to book.
                </p>
              </div>

              <div className="space-y-4">
                <label className="block text-xs font-semibold text-[var(--text-primary)]" htmlFor="setup-service-title">
                  Service name
                  <input
                    id="setup-service-title"
                    name="title"
                    required
                    maxLength={100}
                    placeholder="e.g. Blood pressure check"
                    className="input-admin mt-1 min-h-11"
                  />
                </label>

                <label className="block text-xs font-semibold text-[var(--text-primary)]" htmlFor="setup-service-description">
                  What does the patient get?
                  <textarea
                    id="setup-service-description"
                    name="description"
                    required
                    minLength={12}
                    maxLength={600}
                    rows={4}
                    placeholder="e.g. A quick blood pressure check followed by guidance from the pharmacy team."
                    className="input-admin mt-1 min-h-[7rem] resize-y"
                  />
                </label>
              </div>
            </section>

            <div className="grid gap-4 lg:grid-cols-2">
              <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:p-5">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">Booking &amp; price</h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Leave the price blank if the service is free or priced after assessment.
                  </p>
                </div>

                <div className="space-y-4">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]" htmlFor="setup-service-price">
                    Price (KES) · Optional
                    <input
                      id="setup-service-price"
                      name="price"
                      type="number"
                      min="1"
                      inputMode="numeric"
                      placeholder="e.g. 200"
                      className="input-admin mt-1 min-h-11"
                    />
                  </label>

                  <label className="block text-xs font-semibold text-[var(--text-primary)]" htmlFor="setup-service-payment">
                    Booking payment
                    <select
                      id="setup-service-payment"
                      name="paymentTiming"
                      defaultValue="auto"
                      className="input-admin mt-1 min-h-11"
                    >
                      <option value="auto">Online when available, otherwise pay at visit</option>
                      <option value="after">Reserve now and pay at visit</option>
                      <option value="before">Require online payment</option>
                    </select>
                  </label>

                  <p className="rounded-[var(--radius-md)] bg-[var(--brand-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Online payment becomes available when your pharmacy’s M-Pesa connection is configured. Patients can still reserve when you choose pay-at-visit.
                  </p>
                </div>
              </section>

              <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:p-5">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">Service image</h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Optional, but helpful for a clearer storefront.
                  </p>
                </div>
                <ImageUploadField
                  name="imageUrl"
                  label="Image · Optional"
                  folder="services"
                  hint="Upload a clear service image or paste a public image URL."
                />
              </section>
            </div>

            <div className="rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--status-success)_35%,transparent)] bg-[var(--status-success-soft)] p-3 text-xs leading-relaxed text-[var(--text-primary)]">
              The free plan includes up to 2 active services. You can edit pricing, images, descriptions and booking settings later from <strong>Clinical → Services</strong>.
            </div>

            <div className={`${styles.actions} ${polish.actionsBar} mt-4`}>
              <button
                type="submit"
                className={`btn-primary min-h-11 justify-center ${polish.primaryAction}`}
              >
                Save service &amp; continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>
      ) : null}

      {/* 4. Profile Sub-Step */}
      {activeSubStep === "profile" ? (
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
            <Store className="h-4 w-4" aria-hidden="true" />
            <span>Public Profile</span>
          </div>

          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            A short description that appears on your verified public profile page.
          </p>

          <form action={saveSetupProfileAction} className="space-y-3">
            <input type="hidden" name="source" value="onboard" />
            <input type="hidden" name="pharmacyId" value={pharmacy.id} />

            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              Tagline · Optional
              <input
                name="tagline"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                maxLength={120}
                placeholder="Care close to home"
                className="input-admin mt-1"
              />
            </label>
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              <span className="flex items-center justify-between gap-2">
                <span>About your pharmacy (required)</span>
                <span
                  className={`font-normal tabular-nums ${
                    about.trim().length >= 50 ? "text-[var(--status-success)]" : "text-[var(--text-tertiary)]"
                  }`}
                >
                  {about.trim().length}/50 min
                </span>
              </span>
              <textarea
                name="about"
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                required
                minLength={50}
                rows={4}
                placeholder="Tell patients about your team, prescription dispensing, patient counseling, or community health support."
                className="input-admin mt-1"
              />
            </label>

            <div className={`${styles.actions} ${polish.actionsBar} mt-4`}>
              <button
                type="submit"
                className={`btn-primary justify-center ${polish.primaryAction}`}
              >
                Save &amp; review launch <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>
      ) : null}
    </div>
  );
}
