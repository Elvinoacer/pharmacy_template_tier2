"use client";

import React, { useState, useMemo } from "react";
import { AtmosphericCanvas } from "@/app/components/motion";
import {
  SPECIAL_DOSAGE_FORM_GUIDES,
  MEDICAL_DEVICE_GUIDES,
  type DosageFormGuideType,
  type DeviceGuideType,
} from "@/app/lib/medication-counselling";
import {
  AlertTriangle,
  CheckCircle2,
  AlertOctagon,
  ChevronRight,
  ChevronLeft,
  Check,
  Lightbulb,
} from "lucide-react";

export default function DeviceDosageViewer({
  initialType = "dosage_forms",
  selectedFormId = "inhaler_mdi",
  selectedDeviceId = "spacer",
}: {
  initialType?: "dosage_forms" | "devices";
  selectedFormId?: DosageFormGuideType;
  selectedDeviceId?: DeviceGuideType;
}) {
  const [guideCategory, setGuideCategory] = useState<"dosage_forms" | "devices">(initialType);
  const [activeFormId, setActiveFormId] = useState<DosageFormGuideType>(selectedFormId);
  const [activeDeviceId, setActiveDeviceId] = useState<DeviceGuideType>(selectedDeviceId);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  const activeGuide = useMemo(() => {
    if (guideCategory === "dosage_forms") {
      return SPECIAL_DOSAGE_FORM_GUIDES[activeFormId] || SPECIAL_DOSAGE_FORM_GUIDES.inhaler_mdi;
    }
    return MEDICAL_DEVICE_GUIDES[activeDeviceId] || MEDICAL_DEVICE_GUIDES.spacer;
  }, [guideCategory, activeFormId, activeDeviceId]);

  const handleSelectGuide = (id: string) => {
    if (guideCategory === "dosage_forms") {
      setActiveFormId(id as DosageFormGuideType);
    } else {
      setActiveDeviceId(id as DeviceGuideType);
    }
    setActiveStepIndex(0);
    setCompletedSteps({});
  };

  const currentStep = activeGuide.steps[activeStepIndex] || activeGuide.steps[0];
  const totalSteps = activeGuide.steps.length;

  const toggleStepCompleted = (idx: number) => {
    setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)]">
      <div className="relative isolate overflow-hidden bg-[var(--surface-dark-band)] p-5 text-[#f1f5f9] sm:p-6">
        <AtmosphericCanvas variant="vault" twinkle />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex rounded-full border border-[#273140] bg-[#16263b] px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#96c6fc]">
              Technique Guides
            </span>
            <h3
              className="mt-2 text-xl font-bold text-[#f1f5f9] sm:text-2xl"
              style={{ fontFamily: "var(--font-display), serif" }}
            >
              Dosage Forms &amp; Medical Devices
            </h3>
            <p className="mt-1 max-w-[60ch] text-sm text-[#c8d2de]">
              Up to 70% of medication errors happen due to technique mistakes. Follow step-by-step guidance:
            </p>
          </div>

          <div className="grid w-full grid-cols-2 gap-1.5 rounded-xl border border-[#273140] bg-[#16263b] p-1 sm:w-auto">
            <button
              type="button"
              aria-pressed={guideCategory === "dosage_forms"}
              onClick={() => {
                setGuideCategory("dosage_forms");
                setActiveStepIndex(0);
                setCompletedSteps({});
              }}
              className={`min-h-9 rounded-lg px-3 text-xs font-semibold transition sm:min-h-10 sm:px-4 ${
                guideCategory === "dosage_forms"
                  ? "bg-[#96c6fc] text-[#0b1524]"
                  : "text-[#f1f5f9] hover:bg-[#1e3452]"
              }`}
            >
              11 Dosage Forms
            </button>
            <button
              type="button"
              aria-pressed={guideCategory === "devices"}
              onClick={() => {
                setGuideCategory("devices");
                setActiveStepIndex(0);
                setCompletedSteps({});
              }}
              className={`min-h-9 rounded-lg px-3 text-xs font-semibold transition sm:min-h-10 sm:px-4 ${
                guideCategory === "devices"
                  ? "bg-[#96c6fc] text-[#0b1524]"
                  : "text-[#f1f5f9] hover:bg-[#1e3452]"
              }`}
            >
              7 Medical Devices
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-12">
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:p-5 lg:col-span-4 lg:border-b-0 lg:border-r">
          <p className="mb-3 px-1 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            {guideCategory === "dosage_forms" ? "Select Dosage Formulation" : "Select Medical Device"}
          </p>

          <div data-lenis-prevent className="max-h-[520px] space-y-2 overflow-y-auto overscroll-contain pr-1">
            {guideCategory === "dosage_forms"
              ? Object.entries(SPECIAL_DOSAGE_FORM_GUIDES).map(([id, guide]) => {
                  const isSelected = activeFormId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectGuide(id)}
                      className={`flex min-h-14 w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                        isSelected
                          ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--text-primary)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-sm font-semibold">{guide.title}</p>
                        <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                          {guide.steps.length} verified clinical steps
                        </p>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 ${isSelected ? "text-[var(--brand-primary)]" : "text-[var(--text-tertiary)]"}`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })
              : Object.entries(MEDICAL_DEVICE_GUIDES).map(([id, guide]) => {
                  const isSelected = activeDeviceId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectGuide(id)}
                      className={`flex min-h-14 w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                        isSelected
                          ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--text-primary)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-sm font-semibold">{guide.title}</p>
                        <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                          {guide.steps.length} verified clinical steps
                        </p>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 ${isSelected ? "text-[var(--brand-primary)]" : "text-[var(--text-tertiary)]"}`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-8 lg:col-span-8">
          <div className="border-b border-[var(--border-subtle)] pb-4">
            <h4
              className="text-xl font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), serif" }}
            >
              {activeGuide.title}
            </h4>
            <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-[var(--text-secondary)]">
              {activeGuide.shortDescription}
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="clinical-num text-sm font-semibold text-[var(--text-primary)]">
                Step {activeStepIndex + 1} of {totalSteps}
              </span>
              <span className="clinical-num text-xs text-[var(--text-secondary)]">
                {Object.values(completedSteps).filter(Boolean).length}/{totalSteps} completed
              </span>
            </div>

            <div className="flex items-center gap-1.5" role="group" aria-label="Jump to step">
              {activeGuide.steps.map((st, idx) => {
                const isActive = idx === activeStepIndex;
                const isDone = Boolean(completedSteps[idx]);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveStepIndex(idx)}
                    aria-label={`Go to step ${idx + 1}: ${st.title}`}
                    className={`h-2.5 flex-1 rounded-full transition ${
                      isActive
                        ? "bg-[var(--brand-primary)]"
                        : isDone
                          ? "bg-[var(--status-success)]"
                          : "bg-[var(--border-strong)]"
                    }`}
                  />
                );
              })}
            </div>

            <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-5 sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="clinical-num flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-primary)] text-sm font-bold text-[var(--brand-on-primary)]">
                    {currentStep.stepNumber}
                  </span>
                  <h5 className="text-base font-bold text-[var(--text-primary)]">{currentStep.title}</h5>
                </div>

                <button
                  type="button"
                  aria-pressed={Boolean(completedSteps[activeStepIndex])}
                  onClick={() => toggleStepCompleted(activeStepIndex)}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition ${
                    completedSteps[activeStepIndex]
                      ? "border-[var(--status-success)] bg-[var(--status-success-soft)] text-[var(--status-success)]"
                      : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  {completedSteps[activeStepIndex] ? "Step Done" : "Mark Done"}
                </button>
              </div>

              <p className="max-w-[68ch] text-sm leading-relaxed text-[var(--text-primary)]">
                {currentStep.instruction}
              </p>

              {currentStep.keyNote && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--text-primary)]">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                  <div>
                    <strong>Pharmacist Key:</strong> {currentStep.keyNote}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
                <button
                  type="button"
                  disabled={activeStepIndex === 0}
                  onClick={() => setActiveStepIndex((prev) => Math.max(0, prev - 1))}
                  className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--brand-soft)] disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Previous
                </button>

                <button
                  type="button"
                  disabled={activeStepIndex === totalSteps - 1}
                  onClick={() => setActiveStepIndex((prev) => Math.min(totalSteps - 1, prev + 1))}
                  className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)] disabled:cursor-not-allowed disabled:border disabled:border-[var(--border-control)] disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)]"
                >
                  Next Step <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {"crucialDoList" in activeGuide && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--status-success)] bg-[var(--status-success-soft)] p-4">
                <h6 className="flex items-center gap-2 text-sm font-bold text-[var(--status-success)]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Essential Do&apos;s
                </h6>
                <ul className="mt-2 space-y-1.5 text-sm text-[var(--text-primary)]">
                  {(activeGuide as { crucialDoList: string[] }).crucialDoList.map((d: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-success)]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] p-4">
                <h6 className="flex items-center gap-2 text-sm font-bold text-[var(--status-danger)]">
                  <AlertOctagon className="h-4 w-4" aria-hidden="true" /> Crucial Don&apos;ts
                </h6>
                <ul className="mt-2 space-y-1.5 text-sm text-[var(--text-primary)]">
                  {(activeGuide as { crucialDontList: string[] }).crucialDontList.map((d: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-danger)]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {"safetyWarnings" in activeGuide && (
            <div className="rounded-xl border border-[var(--status-warning)] bg-[var(--status-warning-soft)] p-4 text-sm">
              <h6 className="flex items-center gap-2 font-bold text-[var(--status-warning)]">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" /> Device Safety Warnings &amp; Ranges
              </h6>
              <ul className="mt-2 space-y-1.5 text-[var(--text-primary)]">
                {(activeGuide as { safetyWarnings: string[] }).safetyWarnings.map((w: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-warning)]" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
