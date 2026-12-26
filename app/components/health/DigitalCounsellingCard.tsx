"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AtmosphericCanvas } from "@/app/components/motion";
import type { MedicationCounsellingProfile } from "@/app/lib/medication-counselling";
import {
  SPECIAL_DOSAGE_FORM_GUIDES,
  MEDICAL_DEVICE_GUIDES,
} from "@/app/lib/medication-counselling";
import {
  Activity,
  Droplets,
  Pill,
  Clock,
  Calendar,
  Utensils,
  Thermometer,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  RotateCcw,
  Printer,
  Share2,
  Volume2,
  VolumeX,
  Lock,
  HeartPulse,
  Check,
  LayoutGrid,
  FileText,
  AlertOctagon,
  Lightbulb,
} from "lucide-react";

export default function DigitalCounsellingCard({
  counselling,
  showFullActions = true,
}: {
  counselling: MedicationCounsellingProfile;
  showFullActions?: boolean;
}) {
  const [viewMode, setViewMode] = useState<"grid" | "leaflet">("grid");
  const [activeTab, setActiveTab] = useState<"pillars" | "device" | "form">("pillars");
  const [copiedShare, setCopiedShare] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleShare = () => {
    const fullGuideUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/health/counselling/${counselling.medicineKey}`
        : `/health/counselling/${counselling.medicineKey}`;

    const text = `Digital Medication Counselling Leaflet for ${counselling.brandNames[0]} (${counselling.genericName})\n\nHow to take: ${counselling.howToTake.technique}\nWhen: ${counselling.whenToTake.bestTimeOfDay}\nFood: ${counselling.foodAndDrink.summary}\nStorage: ${counselling.storage.temperatureRange}\nKey side effects: ${counselling.sideEffects.expected.map((s) => s.effect).join(", ")}\nMissed dose: ${counselling.missedDose.neverDoubleUpRule}\n\nFull guide: ${fullGuideUrl}`;

    if (navigator.share) {
      navigator
        .share({
          title: `${counselling.brandNames[0]} Counselling Leaflet`,
          text,
          url: typeof window !== "undefined" ? window.location.href : fullGuideUrl,
        })
        .catch(() => {
          navigator.clipboard?.writeText(text);
          setCopiedShare(true);
          setTimeout(() => setCopiedShare(false), 2500);
        });
    } else {
      navigator.clipboard?.writeText(text);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const toggleSpeech = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const narration = `Patient counselling summary for ${counselling.brandNames[0]}, ${counselling.genericName}. How to take: ${counselling.howToTake.technique}. When to take: ${counselling.whenToTake.bestTimeOfDay}. Food instruction: ${counselling.foodAndDrink.summary}. Storage: ${counselling.storage.temperatureRange}. If a dose is missed: ${counselling.missedDose.ruleOfThumb}. Golden safety rule: ${counselling.missedDose.neverDoubleUpRule}. Always complete your prescribed course. Consult our pharmacist if you have any questions.`;

    const utterance = new SpeechSynthesisUtterance(narration);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const specialFormGuide = counselling.specialDosageForm
    ? SPECIAL_DOSAGE_FORM_GUIDES[counselling.specialDosageForm.guideId]
    : null;

  const deviceGuide = counselling.device
    ? MEDICAL_DEVICE_GUIDES[counselling.device.guideId]
    : null;

  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--elev-1)] print:border-none print:shadow-none">
      {/* Header Band */}
      <div className="relative isolate overflow-hidden bg-[var(--surface-dark-band)] p-5 text-[#f1f5f9] sm:p-8">
        <AtmosphericCanvas variant="vault" twinkle />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#273140] bg-[#16263b] px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#96c6fc]">
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Clinical Leaflet
              </span>
              <span className="rounded-full border border-[#273140] bg-[#111a28] px-3 py-0.5 text-xs font-semibold text-[#c8d2de]">
                12-Pillar Standard
              </span>
              <span className="rounded-full border border-[#273140] bg-[#111a28] px-3 py-0.5 text-xs font-semibold text-[#f1f5f9]">
                {counselling.categoryName}
              </span>
            </div>

            <h2
              className="mt-3 text-2xl font-bold tracking-tight text-[#f1f5f9] sm:text-3xl"
              style={{ fontFamily: "var(--font-display), serif" }}
            >
              {counselling.brandNames[0]}
              {counselling.genericName && counselling.genericName !== counselling.brandNames[0] && (
                <span className="ml-2.5 text-lg font-normal text-[#c8d2de] sm:text-xl">
                  ({counselling.genericName})
                </span>
              )}
            </h2>

            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[#c8d2de]">
              {counselling.standardDosageSummary}
            </p>
          </div>

          {showFullActions && (
            <div className="grid w-full grid-cols-1 gap-2 print:hidden sm:flex sm:w-auto sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={toggleSpeech}
                aria-pressed={isSpeaking}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-xs font-semibold transition ${
                  isSpeaking
                    ? "border-[#ebb387] bg-[#ebb387] text-[#0b1524]"
                    : "border-[#425066] bg-[#16263b] text-[#f1f5f9] hover:bg-[#1e3452]"
                }`}
              >
                {isSpeaking ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
                <span>{isSpeaking ? "Pause Narration" : "Listen (TTS)"}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#425066] bg-[#16263b] px-4 text-xs font-semibold text-[#f1f5f9] transition hover:bg-[#1e3452]"
              >
                {copiedShare ? <Check className="h-4 w-4 text-[#96c6fc]" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
                <span>{copiedShare ? "Link Copied" : "Share"}</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#96c6fc] px-4 text-xs font-bold text-[#0b1524] transition hover:bg-[#b8d9fd]"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print Leaflet</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Toolbar */}
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 text-sm print:hidden sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={activeTab === "pillars"}
            onClick={() => setActiveTab("pillars")}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition ${
              activeTab === "pillars"
                ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
            }`}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            12-Pillar Guide
          </button>

          {specialFormGuide && (
            <button
              type="button"
              aria-pressed={activeTab === "form"}
              onClick={() => setActiveTab("form")}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition ${
                activeTab === "form"
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                  : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
              }`}
            >
              <Pill className="h-4 w-4" aria-hidden="true" />
              {counselling.specialDosageForm?.formName} Technique
            </button>
          )}

          {deviceGuide && (
            <button
              type="button"
              aria-pressed={activeTab === "device"}
              onClick={() => setActiveTab("device")}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition ${
                activeTab === "device"
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                  : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
              }`}
            >
              <Activity className="h-4 w-4" aria-hidden="true" />
              {counselling.device?.deviceName}
            </button>
          )}
        </div>

        {activeTab === "pillars" && (
          <div className="flex w-fit items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              aria-pressed={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition ${
                viewMode === "grid"
                  ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Cards
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "leaflet"}
              onClick={() => setViewMode("leaflet")}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition ${
                viewMode === "leaflet"
                  ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Document
            </button>
          </div>
        )}
      </div>

      {/* Main 12-Pillar Guide Body */}
      {activeTab === "pillars" && (
        <div className="space-y-6 p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--status-warning)] bg-[var(--status-warning-soft)] p-4 text-sm">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
              <div>
                <strong className="block text-sm font-bold text-[var(--text-primary)]">
                  Golden Safety Rule: {counselling.missedDose.neverDoubleUpRule}
                </strong>
                <p className="mt-0.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {counselling.missedDose.ruleOfThumb}
                </p>
              </div>
            </div>
            <Link
              href="/health/counselling"
              className="inline-flex min-h-11 items-center rounded-full border border-[var(--status-warning)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]"
            >
              Missed Dose Calculator →
            </Link>
          </div>

          {viewMode === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <PillarCard pillarNumber={1} title="How to Take" icon={<Pill className="h-4 w-4" aria-hidden="true" />} tone="brand">
                <p className="text-sm font-semibold leading-relaxed text-[var(--text-primary)]">
                  {counselling.howToTake.technique}
                </p>
                <ul className="mt-3 space-y-2">
                  {counselling.howToTake.instructions.map((ins, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-primary)]" />
                      <span>{ins}</span>
                    </li>
                  ))}
                </ul>
                {counselling.howToTake.swallowWholeWarning && (
                  <div className="mt-3 rounded-lg border border-[var(--status-warning)] bg-[var(--status-warning-soft)] p-2.5 text-xs font-semibold text-[var(--text-primary)]">
                    Swallow whole — do NOT crush or chew.
                  </div>
                )}
              </PillarCard>

              <PillarCard pillarNumber={2} title="When to Take" icon={<Clock className="h-4 w-4" aria-hidden="true" />} tone="info">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{counselling.whenToTake.bestTimeOfDay}</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {counselling.whenToTake.circadianRationale}
                </p>
                <div className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-2.5 text-xs text-[var(--text-primary)]">
                  <strong>Routine tip:</strong> {counselling.whenToTake.routineIntegrationTip}
                </div>
              </PillarCard>

              <PillarCard pillarNumber={3} title="How Often (Frequency)" icon={<Calendar className="h-4 w-4" aria-hidden="true" />} tone="brand">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{counselling.howOftenToTake.frequencySchedule}</p>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Interval: <strong className="clinical-num text-[var(--text-primary)]">{counselling.howOftenToTake.intervalHours}</strong>
                </p>
                <div className="mt-3 rounded-lg border border-[var(--status-danger)] bg-[var(--status-danger-soft)] p-2.5 text-xs font-semibold text-[var(--text-primary)]">
                  <strong>Maximum Limit:</strong> {counselling.howOftenToTake.maxDailyDose}
                </div>
              </PillarCard>

              <PillarCard pillarNumber={4} title="Food & Drink Instructions" icon={<Utensils className="h-4 w-4" aria-hidden="true" />} tone="warning">
                <div className="inline-block rounded-full bg-[var(--status-warning-soft)] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[var(--status-warning)]">
                  {counselling.foodAndDrink.rule.replace(/_/g, " ")}
                </div>
                <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">{counselling.foodAndDrink.summary}</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{counselling.foodAndDrink.detailedGuidance}</p>
                <div className="mt-3 space-y-1 text-xs">
                  {counselling.foodAndDrink.grapefruitInteraction && (
                    <p className="font-semibold text-[var(--status-danger)]">Avoid grapefruit juice (interacts with metabolism)</p>
                  )}
                  {counselling.foodAndDrink.dairyCalciumInteraction && (
                    <p className="font-semibold text-[var(--status-warning)]">Space dairy/calcium 2h apart (binding interaction)</p>
                  )}
                  <p className="text-[var(--text-secondary)]">{counselling.foodAndDrink.alcoholWarning}</p>
                </div>
              </PillarCard>

              <PillarCard pillarNumber={5} title="Storage & Shelf-Life" icon={<Thermometer className="h-4 w-4" aria-hidden="true" />} tone="info">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{counselling.storage.temperatureRange}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {counselling.storage.refrigerationRequired ? (
                    <span className="rounded-md bg-[var(--status-info-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--status-info)]">
                      Refrigerate (2–8°C)
                    </span>
                  ) : (
                    <span className="rounded-md bg-[var(--status-success-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--status-success)]">
                      Room Temp (&lt; 25°C)
                    </span>
                  )}
                  {counselling.storage.inUseExpirationDays && (
                    <span className="rounded-md bg-[var(--accent-warm-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-warm)]">
                      Discard after {counselling.storage.inUseExpirationDays} days
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{counselling.storage.homeLocationAdvice}</p>
              </PillarCard>

              <PillarCard pillarNumber={6} title="Special Formulation Technique" icon={<Droplets className="h-4 w-4" aria-hidden="true" />} tone="brand">
                {counselling.specialDosageForm ? (
                  <div>
                    <span className="rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--brand-primary)]">
                      {counselling.specialDosageForm.formName}
                    </span>
                    <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
                      {counselling.specialDosageForm.highlightedInstruction}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("form")}
                      className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[var(--brand-primary)] hover:underline"
                    >
                      Open Step-by-Step Guide →
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-secondary)]">
                    Standard solid oral tablet/capsule formulation. Swallow with adequate water in an upright posture.
                  </p>
                )}
              </PillarCard>

              <PillarCard pillarNumber={7} title="Expected Side Effects & Red Flags" icon={<AlertTriangle className="h-4 w-4" aria-hidden="true" />} tone="danger">
                <div className="space-y-2">
                  {counselling.sideEffects.expected.map((se, i) => (
                    <div key={i} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-2.5 text-xs">
                      <p className="font-semibold text-[var(--text-primary)]">{se.effect}</p>
                      <p className="mt-0.5 text-[var(--text-secondary)]">{se.homeManagement}</p>
                    </div>
                  ))}
                  <div className="rounded-lg border border-[var(--status-danger)] bg-[var(--status-danger-soft)] p-3 text-xs text-[var(--text-primary)]">
                    <strong className="block font-bold text-[var(--status-danger)]">Emergency Red Flags (call 999 / 112):</strong>
                    <ul className="mt-1 list-inside list-disc space-y-0.5">
                      {counselling.sideEffects.emergencyRedFlags.slice(0, 2).map((rf, i) => (
                        <li key={i}>{rf}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </PillarCard>

              <PillarCard pillarNumber={8} title="If a Dose Is Missed" icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />} tone="info">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{counselling.missedDose.ruleOfThumb}</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {counselling.missedDose.specificScenarioGuidance}
                </p>
                <div className="mt-3 rounded-lg border border-[var(--status-danger)] bg-[var(--status-danger-soft)] p-2.5 text-xs font-semibold text-[var(--text-primary)]">
                  {counselling.missedDose.neverDoubleUpRule}
                </div>
              </PillarCard>

              <PillarCard pillarNumber={9} title="Completing Your Course" icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />} tone="info">
                <div className="inline-block rounded-full bg-[var(--status-info-soft)] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[var(--status-info)]">
                  {counselling.courseCompletion.importance} Adherence
                </div>
                <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">{counselling.courseCompletion.rationale}</p>
                {counselling.courseCompletion.antimicrobialResistanceWarning && (
                  <div className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-2.5 text-xs text-[var(--text-primary)]">
                    <strong>AMR Protection:</strong> {counselling.courseCompletion.antimicrobialResistanceWarning}
                  </div>
                )}
              </PillarCard>

              <PillarCard pillarNumber={10} title="Device Protocol" icon={<Activity className="h-4 w-4" aria-hidden="true" />} tone="brand">
                {counselling.device ? (
                  <div>
                    <span className="rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--brand-primary)]">
                      {counselling.device.deviceName}
                    </span>
                    <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">{counselling.device.quickInstructions}</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("device")}
                      className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[var(--brand-primary)] hover:underline"
                    >
                      View Device Protocol →
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-secondary)]">
                    No specialized medical device is required for this medication formulation.
                  </p>
                )}
              </PillarCard>

              <PillarCard pillarNumber={11} title="Safe Handling & Disposal" icon={<Lock className="h-4 w-4" aria-hidden="true" />} tone="brand">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{counselling.safeHandling.safeDisposal}</p>
                <div className="mt-3 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  <p>{counselling.safeHandling.handHygiene}</p>
                  <p>{counselling.safeHandling.childProofing}</p>
                  <p className="font-semibold text-[var(--status-danger)]">{counselling.safeHandling.neverShareMessage}</p>
                </div>
              </PillarCard>

              <PillarCard pillarNumber={12} title="When to Return" icon={<HeartPulse className="h-4 w-4" aria-hidden="true" />} tone="danger">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Improvement timeline: <strong>{counselling.whenToReturn.expectedImprovementTimeline}</strong>
                </p>
                <div className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  <p className="font-semibold text-[var(--brand-primary)]">Pharmacist Review If:</p>
                  <ul className="list-inside list-disc space-y-0.5">
                    {counselling.whenToReturn.pharmacistConsultTriggers.slice(0, 2).map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                  <p className="pt-1 font-semibold text-[var(--status-danger)]">Emergency Care If:</p>
                  <ul className="list-inside list-disc space-y-0.5 text-[var(--text-primary)]">
                    {counselling.whenToReturn.doctorEmergencyTriggers.slice(0, 2).map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </PillarCard>
            </div>
          ) : (
            <div className="mx-auto max-w-[68ch] space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-5 text-sm leading-relaxed text-[var(--text-primary)] sm:p-8">
              <div className="border-b border-[var(--border-subtle)] pb-4">
                <h3 className="text-lg font-bold text-[var(--text-primary)]">
                  Clinical Patient Leaflet: {counselling.brandNames[0]} ({counselling.genericName})
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Standard 12-Pillar Medication Administration Protocol · Afyvia Pharmacy
                </p>
              </div>

              <div className="space-y-4 divide-y divide-[var(--border-subtle)]">
                <LeafletRow title="1. How to take" content={counselling.howToTake.technique} />
                <LeafletRow title="2. When to take" content={`${counselling.whenToTake.bestTimeOfDay} — ${counselling.whenToTake.circadianRationale}`} />
                <LeafletRow title="3. Frequency" content={`${counselling.howOftenToTake.frequencySchedule}. Maximum daily cap: ${counselling.howOftenToTake.maxDailyDose}`} />
                <LeafletRow title="4. Food & drink" content={`${counselling.foodAndDrink.summary} ${counselling.foodAndDrink.detailedGuidance}`} />
                <LeafletRow title="5. Storage" content={`${counselling.storage.temperatureRange}. ${counselling.storage.homeLocationAdvice}`} />
                <LeafletRow title="6. Special dosage form" content={counselling.specialDosageForm ? `${counselling.specialDosageForm.formName}: ${counselling.specialDosageForm.highlightedInstruction}` : "Standard oral tablet/capsule."} />
                <LeafletRow title="7. Side effects" content={`Common: ${counselling.sideEffects.expected.map((e) => e.effect).join(", ")}. Red flags: ${counselling.sideEffects.emergencyRedFlags.join("; ")}`} />
                <LeafletRow title="8. Missed dose" content={`${counselling.missedDose.ruleOfThumb} ${counselling.missedDose.neverDoubleUpRule}`} />
                <LeafletRow title="9. Course completion" content={`${counselling.courseCompletion.rationale} ${counselling.courseCompletion.antimicrobialResistanceWarning || ""}`} />
                <LeafletRow title="10. Device protocol" content={counselling.device ? `${counselling.device.deviceName}: ${counselling.device.quickInstructions}` : "None required."} />
                <LeafletRow title="11. Safe handling" content={`${counselling.safeHandling.safeDisposal} ${counselling.safeHandling.neverShareMessage}`} />
                <LeafletRow title="12. Clinician return" content={`Expected recovery in ${counselling.whenToReturn.expectedImprovementTimeline}. Triggers: ${counselling.whenToReturn.pharmacistConsultTriggers.join(", ")}`} />
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "form" && specialFormGuide && (
        <div className="space-y-6 p-5 sm:p-8">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] p-5">
            <div className="flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
              <Pill className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
              {specialFormGuide.title}
            </div>
            <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-[var(--text-secondary)]">
              {specialFormGuide.shortDescription}
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-[var(--text-primary)]">Step-by-Step Technique</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              {specialFormGuide.steps.map((st) => (
                <div key={st.stepNumber} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="clinical-num flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--brand-primary)] text-xs font-bold text-[var(--brand-on-primary)]">
                      {st.stepNumber}
                    </span>
                    <h5 className="text-sm font-semibold text-[var(--text-primary)]">{st.title}</h5>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{st.instruction}</p>
                  {st.keyNote && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-[var(--brand-soft)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]">
                      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                      <span>{st.keyNote}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[var(--status-success)] bg-[var(--status-success-soft)] p-4">
              <h5 className="flex items-center gap-2 text-sm font-bold text-[var(--status-success)]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Essential Do&apos;s
              </h5>
              <ul className="mt-2 space-y-1.5 text-sm text-[var(--text-primary)]">
                {specialFormGuide.crucialDoList.map((d, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-success)]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] p-4">
              <h5 className="flex items-center gap-2 text-sm font-bold text-[var(--status-danger)]">
                <AlertOctagon className="h-4 w-4" aria-hidden="true" /> Crucial Don&apos;ts
              </h5>
              <ul className="mt-2 space-y-1.5 text-sm text-[var(--text-primary)]">
                {specialFormGuide.crucialDontList.map((d, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-danger)]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === "device" && deviceGuide && (
        <div className="space-y-6 p-5 sm:p-8">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--status-info-soft)] p-5">
            <div className="flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
              <Activity className="h-5 w-5 text-[var(--status-info)]" aria-hidden="true" />
              {deviceGuide.title}
            </div>
            <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-[var(--text-secondary)]">
              {deviceGuide.shortDescription}
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-[var(--text-primary)]">Device Step-by-Step Instructions</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              {deviceGuide.steps.map((st) => (
                <div key={st.stepNumber} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="clinical-num flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--status-info)] text-xs font-bold text-[var(--brand-on-primary)]">
                      {st.stepNumber}
                    </span>
                    <h5 className="text-sm font-semibold text-[var(--text-primary)]">{st.title}</h5>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{st.instruction}</p>
                  {st.keyNote && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-[var(--status-info-soft)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]">
                      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-info)]" aria-hidden="true" />
                      <span>{st.keyNote}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PillarCard({
  pillarNumber,
  title,
  icon,
  tone,
  children,
}: {
  pillarNumber: number;
  title: string;
  icon: React.ReactNode;
  tone: "brand" | "info" | "warning" | "danger";
  children: React.ReactNode;
}) {
  const badgeClasses = {
    brand: "bg-[var(--brand-soft)] text-[var(--brand-primary)]",
    info: "bg-[var(--status-info-soft)] text-[var(--status-info)]",
    warning: "bg-[var(--status-warning-soft)] text-[var(--status-warning)]",
    danger: "bg-[var(--status-danger-soft)] text-[var(--status-danger)]",
  };

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] transition hover:border-[var(--border-strong)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`clinical-num flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${badgeClasses[tone]}`}>
            {pillarNumber}
          </span>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">{title}</h3>
        </div>
        <span className="text-[var(--text-tertiary)]">{icon}</span>
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function LeafletRow({ title, content }: { title: string; content: string }) {
  return (
    <div className="grid gap-1.5 pt-3 sm:grid-cols-12">
      <div className="font-semibold text-[var(--brand-primary)] sm:col-span-4">{title}</div>
      <div className="text-[var(--text-primary)] sm:col-span-8">{content}</div>
    </div>
  );
}
