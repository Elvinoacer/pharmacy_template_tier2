"use client";

import { useState } from "react";
import Link from "next/link";
import {
  RefreshCw,
  Calendar,
  CheckCircle2,
  Package,
  Truck,
  ShieldCheck,
  ArrowRight,
  Info,
  Clock,
  Pill,
  XCircle,
  HelpCircle,
  TrendingUp,
  Award,
} from "lucide-react";
import { toast } from "@/app/components/Toaster";
import { formatDate } from "@/app/lib/time";
import type { PatientSyncPlan } from "@/app/lib/services/refill-sync";

export function RefillSyncView({
  initialPlan,
}: {
  initialPlan: PatientSyncPlan;
}) {
  const [plan, setPlan] = useState<PatientSyncPlan>(initialPlan);
  const [selectedAnchorDay, setSelectedAnchorDay] = useState<number>(
    initialPlan.targetAnchorDay || 1
  );
  const [selectedPrescriptionIds, setSelectedPrescriptionIds] = useState<string[]>(() => {
    return initialPlan.medications.map((m) => m.prescriptionId);
  });
  const [preferredPickup, setPreferredPickup] = useState<"pickup" | "delivery">("pickup");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showFaq, setShowFaq] = useState(false);

  // Recalculate plan when anchor day changes
  async function handleAnchorChange(newDay: number) {
    setSelectedAnchorDay(newDay);
    setLoading(true);
    try {
      const res = await fetch(`/api/portal/sync?anchorDay=${newDay}`);
      if (!res.ok) throw new Error("Failed to recalculate sync plan");
      const json: PatientSyncPlan = await res.json();
      setPlan(json);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error updating anchor date");
    } finally {
      setLoading(false);
    }
  }

  function togglePrescription(id: string) {
    setSelectedPrescriptionIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  function selectAllPrescriptions() {
    setSelectedPrescriptionIds(plan.medications.map((m) => m.prescriptionId));
  }

  async function handleEnroll() {
    if (selectedPrescriptionIds.length === 0) {
      toast.error("Please select at least one prescription to synchronize.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/portal/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          anchorDay: selectedAnchorDay,
          prescriptionIds: selectedPrescriptionIds,
          preferredPickup,
          notes: "Patient portal sync enrollment",
        }),
      });

      if (!res.ok) throw new Error("Failed to save sync enrollment");
      toast.success("You're enrolled in Med Sync. Selected medicines are now aligned.");
      setPlan((prev) => ({ ...prev, isEnrolled: true, enrollmentStatus: "active" }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to enroll in Med Sync");
    } finally {
      setSubmitting(false);
    }
  }

  const anchorDays = [1, 5, 10, 15, 20, 25];

  const selectedMedications = plan.medications.filter((m) =>
    selectedPrescriptionIds.includes(m.prescriptionId)
  );

  const totalBridgeCost = selectedMedications.reduce((acc, m) => acc + m.bridgeCost, 0);
  const totalMonthlyCost = selectedMedications.reduce((acc, m) => acc + m.syncedMonthlyCost, 0);

  return (
    <div className="min-w-0 space-y-8">
      {/* ── HERO BANNER ── */}
      <div className="rounded-2xl border border-[#273140] bg-[var(--surface-dark-band,#0d1624)] p-6 text-[#f1f5f9] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8">
        <div className="max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#425066] bg-[#16263b] px-3 py-1 text-xs font-semibold text-[#96c6fc]">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden />
              Refill alignment
            </span>
            {plan.isEnrolled && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#122620] px-3 py-1 text-xs font-semibold text-[#6ed1a4]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                Active enrollment
              </span>
            )}
          </div>

          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            All your regular medicines. One monthly pickup.
          </h2>

          <p className="max-w-2xl text-sm leading-relaxed text-[#c8d2de] sm:text-base">
            Align recurring prescriptions to one monthly pickup or delivery date.
          </p>
        </div>
      </div>

      {/* ── BEFORE VS AFTER COMPARISON CARDS ── */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-3xl border border-rose-200 bg-rose-50/30 p-5 shadow-2xs space-y-2">
          <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
            <XCircle className="h-4 w-4 text-rose-600" />
            <span>Without Med Sync (Fragmented)</span>
          </div>
          <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              <span>3 to 4 separate pharmacy trips or deliveries every month</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              <span>Easy to accidentally run out of one vital medication</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              <span>Frequent last-minute rush calls to physician for renewals</span>
            </li>
          </ul>
        </div>

        <div className="rounded-3xl border border-[var(--status-success)]/30 bg-[var(--status-success-soft)] p-5 shadow-2xs space-y-2">
          <div className="flex items-center gap-2 text-[var(--status-success)] font-bold text-sm">
            <CheckCircle2 className="h-4 w-4 text-[var(--status-success)]" />
            <span>With Med Sync (Synchronized)</span>
          </div>
          <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-success)]" />
              <span>1 single scheduled monthly pickup or delivery on your chosen day</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-success)]" />
              <span>All medications pre-packaged and reviewed by pharmacist together</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-success)]" />
              <span>Proactive doctor refill renewals handled by pharmacy in advance</span>
            </li>
          </ul>
        </div>
      </div>

      {/* ── 3-STEP CONFIGURATION & SUMMARY ── */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* LEFT 2 COLS: CONFIGURATION */}
        <div className="lg:col-span-2 space-y-6">
          {/* STEP 1: CHOOSE ANCHOR DAY */}
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-2xl bg-[var(--brand-primary)] text-sm font-extrabold text-[var(--brand-on-primary)] shadow-2xs">
                1
              </span>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  Select your Monthly Anchor Day
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Choose which day of the month is most convenient for pickup or delivery.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {anchorDays.map((day) => {
                const isSelected = selectedAnchorDay === day;
                return (
                  <button
                    key={day}
                    onClick={() => handleAnchorChange(day)}
                    disabled={loading}
                    className={`rounded-2xl p-3 text-center transition border ${
                      isSelected
                        ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)] font-extrabold ring-2 ring-[var(--brand-primary)]/25 shadow-2xs"
                        : "border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-subtle)]"
                    }`}
                  >
                    <span className="block text-lg font-bold">Day {day}</span>
                    <span className="block text-sm text-[var(--text-secondary)]">of month</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 rounded-2xl bg-[var(--bg-surface-subtle)] p-4 text-sm text-[var(--text-secondary)] border border-[var(--border-subtle)]">
              <Calendar className="h-4 w-4 text-[var(--brand-primary)] shrink-0" />
              <span>
                Target first synchronized refill date:{" "}
                <strong className="text-[var(--text-primary)]">
                  {formatDate(new Date(plan.targetSyncDate))}
                </strong>
              </span>
            </div>
          </div>

          {/* STEP 2: SELECT MEDICATIONS */}
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-2xl bg-[var(--brand-primary)] text-sm font-extrabold text-[var(--brand-on-primary)] shadow-2xs">
                  2
                </span>
                <div>
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    Select Maintenance Medications
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Choose which ongoing prescriptions to bundle together.
                  </p>
                </div>
              </div>

              <button
                onClick={selectAllPrescriptions}
                className="min-h-11 min-w-11 text-sm font-bold text-[var(--brand-primary)] hover:underline"
              >
                Select All
              </button>
            </div>

            <div className="space-y-3">
              {plan.medications.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-8 text-center text-sm text-[var(--text-tertiary)]">
                  No active prescriptions found. Contact your pharmacy to add ongoing medications.
                </div>
              ) : (
                plan.medications.map((med) => {
                  const isChecked = selectedPrescriptionIds.includes(med.prescriptionId);

                  return (
                    <div
                      key={med.prescriptionId}
                      onClick={() => togglePrescription(med.prescriptionId)}
                      className={`cursor-pointer rounded-2xl border p-4 transition flex items-start justify-between gap-3 ${
                        isChecked
                          ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] shadow-2xs"
                          : "border-[var(--border-subtle)] bg-white opacity-60 hover:opacity-100"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="mt-1 h-4 w-4 rounded text-[var(--brand-primary)] focus:ring-[var(--brand-primary)]"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-[var(--text-primary)]">{med.medicineName}</h4>
                            {med.isSynced && (
                              <span className="rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-sm font-bold text-[var(--brand-primary)]">
                                Synced
                              </span>
                            )}
                          </div>
                          {med.dosage && (
                            <p className="text-sm text-[var(--text-secondary)] mt-0.5">{med.dosage}</p>
                          )}
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-[var(--text-secondary)]">
                            <span>
                              Current Supply:{" "}
                              <strong className="text-[var(--text-primary)]">
                                {med.currentDaysRemaining > 0
                                  ? `${med.currentDaysRemaining} days remaining`
                                  : "Refill due now"}
                              </strong>
                            </span>
                            {med.bridgeDaysNeeded > 0 && (
                              <span className="text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md font-bold text-sm">
                                Bridge short-fill: +{med.bridgeQuantity} units ({med.bridgeDaysNeeded} days)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-sm font-bold text-[var(--text-primary)]">
                          ${med.syncedMonthlyCost.toFixed(2)}
                        </span>
                        <span className="block text-sm text-[var(--text-tertiary)]">per month (30d)</span>
                        {med.bridgeCost > 0 && (
                          <span className="block text-sm text-amber-700 font-semibold mt-1">
                            +${med.bridgeCost.toFixed(2)} bridge
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* STEP 3: PICKUP OR DELIVERY */}
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-2xl bg-[var(--brand-primary)] text-sm font-extrabold text-[var(--brand-on-primary)] shadow-2xs">
                3
              </span>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  Fulfillment Preference
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  How would you like to receive your monthly synchronized order?
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPreferredPickup("pickup")}
                className={`rounded-2xl p-4 text-left border transition flex items-start gap-3 ${
                  preferredPickup === "pickup"
                    ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--text-primary)] ring-2 ring-[var(--brand-primary)]/25 shadow-2xs"
                    : "border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                }`}
              >
                <Package className="h-5 w-5 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                <div>
                  <span className="block font-bold text-sm text-[var(--text-primary)]">Pharmacy Pickup</span>
                  <span className="block text-sm text-[var(--text-secondary)]">
                    Ready at main branch counter on day {selectedAnchorDay}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPreferredPickup("delivery")}
                className={`rounded-2xl p-4 text-left border transition flex items-start gap-3 ${
                  preferredPickup === "delivery"
                    ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--text-primary)] ring-2 ring-[var(--brand-primary)]/25 shadow-2xs"
                    : "border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                }`}
              >
                <Truck className="h-5 w-5 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                <div>
                  <span className="block font-bold text-sm text-[var(--text-primary)]">Free Monthly Delivery</span>
                  <span className="block text-sm text-[var(--text-secondary)]">
                    Dispatched automatically to your address on day {selectedAnchorDay}
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COL: SUMMARY CARD & ENROLLMENT CTA */}
        <div>
          <div className="sticky top-6 rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-black/5 pb-3">
              <h3 className="font-bold text-base text-[var(--text-primary)]">Synchronization Summary</h3>
              <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" />
            </div>

            <div className="space-y-4 text-sm text-[var(--text-secondary)]">
              <div className="flex items-center justify-between">
                <span>Selected Medications</span>
                <span className="font-bold text-[var(--text-primary)]">{selectedMedications.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Monthly Anchor Day</span>
                <span className="font-bold text-[var(--brand-primary)]">Day {selectedAnchorDay} of month</span>
              </div>
              <div className="flex items-center justify-between">
                <span>First Synced Refill Date</span>
                <span className="font-bold text-[var(--text-primary)]">
                  {formatDate(new Date(plan.targetSyncDate))}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Fulfillment Preference</span>
                <span className="font-bold capitalize text-[var(--text-primary)]">{preferredPickup}</span>
              </div>

              <div className="border-t border-black/5 pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span>One-time Bridge Short-Fill Cost</span>
                  <span className="font-bold text-[var(--text-primary)]">${totalBridgeCost.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-[var(--text-primary)]">Ongoing Monthly Total</span>
                  <span className="font-bold text-[var(--brand-primary)]">${totalMonthlyCost.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[var(--brand-soft)] p-4 border border-[var(--brand-primary)]/20 text-sm text-[var(--brand-primary)] space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Pharmacy Clinical Guarantee</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-normal">
                Our clinical pharmacist monitors drug interactions, safety, and contacts your physician before refills expire so you never miss a treatment cycle.
              </p>
            </div>

            <button
              type="button"
              onClick={handleEnroll}
              disabled={submitting || selectedMedications.length === 0}
              className="min-h-11 min-w-11 btn-primary w-full justify-center text-sm py-4 font-bold shadow-xs"
            >
              {submitting ? (
                "Saving Enrollment…"
              ) : plan.isEnrolled ? (
                "Update My Med Sync"
              ) : (
                <>
                  <span>Enroll in Med Sync</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
