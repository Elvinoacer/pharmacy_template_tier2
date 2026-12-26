"use client";

import React, { useState, useMemo } from "react";
import { CheckCircle2, PhoneCall, ShieldCheck } from "lucide-react";
import { AtmosphericCanvas } from "@/app/components/motion";
import { pharmacy } from "@/app/lib/data";

type DosingSchedule =
  | "once_daily"
  | "twice_daily"
  | "three_times_daily"
  | "four_times_daily"
  | "antibiotic"
  | "oral_contraceptive"
  | "insulin"
  | "prn";

const SCHEDULE_PRESETS: Array<{
  id: DosingSchedule;
  title: string;
  subtitle: string;
  interval: string;
}> = [
  { id: "once_daily", title: "Once Daily (QD)", subtitle: "Every 24 hours (e.g. BP, Cholesterol)", interval: "24 hours" },
  { id: "twice_daily", title: "Twice Daily (BID)", subtitle: "Every 12 hours (e.g. Metformin, Heart meds)", interval: "12 hours" },
  { id: "three_times_daily", title: "3x Daily (TID)", subtitle: "Every 8 hours (e.g. Amoxicillin)", interval: "8 hours" },
  { id: "four_times_daily", title: "4x Daily (QID)", subtitle: "Every 6 hours (e.g. Pain, Eye drops)", interval: "6 hours" },
  { id: "antibiotic", title: "Antibiotic Course", subtitle: "Strict time-dependent bacterial killing", interval: "8–12 hours" },
  { id: "oral_contraceptive", title: "Contraceptive Pill", subtitle: "Combined or Mini-Pill", interval: "24 hours" },
  { id: "insulin", title: "Insulin / Injectable", subtitle: "Basal long-acting or bolus with meals", interval: "Variable" },
  { id: "prn", title: "As Needed (PRN)", subtitle: "Pain relief, allergies, antacids", interval: "PRN" },
];

export default function MissedDoseCalculator() {
  const [schedule, setSchedule] = useState<DosingSchedule>("once_daily");
  const [hoursAgo, setHoursAgo] = useState<number>(3);
  const [hoursUntilNext, setHoursUntilNext] = useState<number>(9);

  const activePreset = useMemo(() => {
    return SCHEDULE_PRESETS.find((s) => s.id === schedule) || SCHEDULE_PRESETS[0];
  }, [schedule]);

  const advice = useMemo(() => {
    switch (schedule) {
      case "once_daily": {
        if (hoursAgo <= 12 && hoursUntilNext >= 6) {
          return {
            status: "take_now" as const,
            tone: "good" as const,
            badge: "Safe to Take Missed Dose Now",
            title: "Take Your Missed Dose Now",
            advice: "Since less than 12 hours have passed and your next scheduled dose is more than 6 hours away, take your missed dose as soon as possible. Resume your regular schedule tomorrow.",
            rules: [
              "Take the missed tablet now with a full glass of water (and food if required).",
              "Take tomorrow's scheduled dose at your regular time.",
              "NEVER take two doses together tomorrow to 'catch up'.",
            ],
          };
        }
        return {
          status: "skip" as const,
          tone: "warn" as const,
          badge: "Skip Missed Dose & Wait for Next",
          title: "Skip This Dose Completely",
          advice: "Since you are close to your next scheduled dose (less than 6 hours away), SKIP the missed dose completely. Taking it now would cause dangerous drug accumulation.",
          rules: [
            "Do not take a double dose at your next scheduled time.",
            "Take your next dose at the regular scheduled time tomorrow.",
            "Set a daily phone alarm to stay on track.",
          ],
        };
      }
      case "twice_daily": {
        if (hoursAgo <= 4 && hoursUntilNext >= 4) {
          return {
            status: "take_now" as const,
            tone: "good" as const,
            badge: "Safe to Take Now",
            title: "Take Your Missed Dose Now",
            advice: "Take your missed dose now. If your next dose is within 4–6 hours, you can push the next dose by 1–2 hours to maintain safe interval spacing.",
            rules: [
              "Take the single missed dose immediately.",
              "Space your following dose by at least 6 to 8 hours.",
              "Never take two doses together.",
            ],
          };
        }
        return {
          status: "skip" as const,
          tone: "warn" as const,
          badge: "Skip & Wait for Next 12h Slot",
          title: "Skip This Dose",
          advice: "It is too close to your next 12-hour dose (within 4 hours). Skip the missed dose and resume on schedule.",
          rules: [
            "Skip the forgotten tablet.",
            "Take only ONE dose at your next scheduled slot.",
            "Double-dosing can cause blood pressure crashes or hypoglycemic shock.",
          ],
        };
      }
      case "three_times_daily":
      case "four_times_daily": {
        if (hoursAgo <= 2 && hoursUntilNext >= 3) {
          return {
            status: "take_now" as const,
            tone: "good" as const,
            badge: "Take Now (Within 2-Hour Window)",
            title: "Take Missed Dose Immediately",
            advice: "Take the missed dose now, and slightly space out your next dose if needed.",
            rules: [
              "Take now with a light snack or water.",
              "Ensure at least 3 to 4 hours elapse before taking your next dose.",
            ],
          };
        }
        return {
          status: "skip" as const,
          tone: "warn" as const,
          badge: "Skip Missed Dose",
          title: "Skip and Wait for Next Slot",
          advice: "For frequent 6-to-8 hour dosing schedules, taking pills too close together causes toxic drug peaks. Skip the missed dose.",
          rules: [
            "Skip the missed dose entirely.",
            "Resume on-time with your next scheduled slot.",
            "Never take 2 pills together.",
          ],
        };
      }
      case "antibiotic":
        return {
          status: "take_now" as const,
          tone: "good" as const,
          badge: "Antibiotic Rule: Take As Soon As Remembered",
          title: "Take Missed Antibiotic Immediately",
          advice: "Antibiotics require consistent blood concentrations to kill bacteria. If you remember midway through your interval, take it now. If your next dose is due within 2 hours, skip and extend your course by one dose at the end.",
          rules: [
            "Take the missed dose now unless within 2 hours of next scheduled dose.",
            "Never double up pills.",
            "Finish every single remaining dose in the bottle to prevent superbug antibiotic resistance (AMR).",
          ],
        };
      case "oral_contraceptive":
        return {
          status: "caution" as const,
          tone: "special" as const,
          badge: "Contraceptive Hormone Protocol",
          title: "Birth Control Pill Protocol",
          advice: "For combined pills: If 1 pill is missed (< 24h late), take it as soon as remembered (even if taking 2 pills in one day), and continue the pack. Contraceptive efficacy is preserved.",
          rules: [
            "1 pill missed: Take missed pill now + today's regular pill. No backup needed.",
            "2 or more pills missed: Take most recent missed pill now, continue pack, and USE CONDOMS (backup protection) for 7 consecutive days.",
            "Progestin-only Mini-Pill (POP): If > 3 hours late, take now and use condoms for 48 hours.",
          ],
        };
      case "insulin":
        return {
          status: "caution" as const,
          tone: "special" as const,
          badge: "Test Blood Sugar Immediately",
          title: "Check Blood Glucose Before Dosing",
          advice: "For missed insulin, your action depends on insulin type (Basal vs Rapid-Acting). NEVER inject blind without checking blood sugar.",
          rules: [
            "TEST BLOOD SUGAR IMMEDIATELY with your glucometer.",
            "Basal (Long-acting / Glargine): If remembered within a few hours, take normal dose. If > 12h late, take half dose or call pharmacist.",
            "Rapid-acting (with meals): If you forgot during a meal, take immediately after eating. If 2+ hours after meal, test blood sugar first.",
            "Never double your insulin dose (extreme hypoglycemia risk).",
          ],
        };
      case "prn":
        return {
          status: "skip" as const,
          tone: "info" as const,
          badge: "As-Needed (PRN) Symptom Relief",
          title: "Take Only If Symptoms Are Present",
          advice: "As-needed medicines (pain relievers, allergy pills, antacids) are only taken when you experience active symptoms. If you have no symptoms, skip the dose completely.",
          rules: [
            "If in pain or feverish: check that at least 4 to 6 hours have passed since your previous dose before taking another tablet.",
            "Never exceed the 24-hour maximum cap printed on the label.",
          ],
        };
    }
  }, [schedule, hoursAgo, hoursUntilNext]);

  const outcomeWrap =
    advice.tone === "good"
      ? "border-[var(--status-success)] bg-[var(--status-success-soft)]"
      : advice.tone === "warn"
        ? "border-[var(--status-danger)] bg-[var(--status-danger-soft)]"
        : advice.tone === "info"
          ? "border-[var(--status-info)] bg-[var(--status-info-soft)]"
          : "border-[var(--status-warning)] bg-[var(--status-warning-soft)]";

  const outcomeText =
    advice.tone === "good"
      ? "text-[var(--status-success)]"
      : advice.tone === "warn"
        ? "text-[var(--status-danger)]"
        : advice.tone === "info"
          ? "text-[var(--status-info)]"
          : "text-[var(--status-warning)]";

  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)]">
      <div className="relative isolate overflow-hidden bg-[var(--surface-dark-band)] p-5 text-[#f1f5f9] sm:p-7">
        <AtmosphericCanvas variant="vault" twinkle />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex rounded-full border border-[#273140] bg-[#16263b] px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#96c6fc]">
              Clinical Safety Tool
            </span>
            <h3
              className="mt-2 text-xl font-bold text-[#f1f5f9] sm:text-2xl"
              style={{ fontFamily: "var(--font-display), serif" }}
            >
              Missed-Dose Decision Assistant
            </h3>
            <p className="mt-1 max-w-[68ch] text-sm text-[#c8d2de]">
              Select your medication dosing frequency and time elapsed to calculate instant clinical guidance.
            </p>
          </div>
          <div className="hidden items-center gap-2 rounded-xl border border-[#273140] bg-[#16263b] px-4 py-2 text-xs font-semibold text-[#96c6fc] sm:flex">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Pharmacist Rules
          </div>
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            1. Select Medication Frequency Schedule
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {SCHEDULE_PRESETS.map((preset) => {
              const isSelected = schedule === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSchedule(preset.id)}
                  className={`min-h-16 rounded-xl border p-3.5 text-left transition ${
                    isSelected
                      ? "border-[var(--brand-primary)] bg-[var(--brand-soft)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]"
                  }`}
                >
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{preset.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-snug text-[var(--text-secondary)]">
                    {preset.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {schedule !== "antibiotic" && schedule !== "oral_contraceptive" && schedule !== "insulin" && schedule !== "prn" && (
          <div className="space-y-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:p-6">
            <div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <label htmlFor="missed-hours-ago" className="text-sm font-semibold text-[var(--text-primary)]">
                  2. How many hours ago was your dose due?
                </label>
                <span className="clinical-num w-fit rounded-full bg-[var(--brand-primary)] px-3 py-0.5 text-xs font-bold text-[var(--brand-on-primary)]">
                  {hoursAgo} {hoursAgo === 1 ? "hour" : "hours"} ago
                </span>
              </div>
              <input
                id="missed-hours-ago"
                type="range"
                min={1}
                max={20}
                value={hoursAgo}
                onChange={(e) => setHoursAgo(Number(e.target.value))}
                className="mt-3 w-full cursor-pointer accent-[var(--brand-primary)]"
              />
              <div className="mt-1 flex justify-between text-xs font-medium text-[var(--text-tertiary)]">
                <span>1h</span>
                <span>6h</span>
                <span>12h</span>
                <span>20h</span>
              </div>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <label htmlFor="missed-hours-next" className="text-sm font-semibold text-[var(--text-primary)]">
                  3. In how many hours is your NEXT scheduled dose due?
                </label>
                <span className="clinical-num w-fit rounded-full bg-[var(--brand-primary)] px-3 py-0.5 text-xs font-bold text-[var(--brand-on-primary)]">
                  In {hoursUntilNext} {hoursUntilNext === 1 ? "hour" : "hours"}
                </span>
              </div>
              <input
                id="missed-hours-next"
                type="range"
                min={1}
                max={24}
                value={hoursUntilNext}
                onChange={(e) => setHoursUntilNext(Number(e.target.value))}
                className="mt-3 w-full cursor-pointer accent-[var(--brand-primary)]"
              />
              <div className="mt-1 flex justify-between text-xs font-medium text-[var(--text-tertiary)]">
                <span>1h</span>
                <span>6h</span>
                <span>12h</span>
                <span>24h</span>
              </div>
            </div>
          </div>
        )}

        <div className={`rounded-2xl border p-5 sm:p-6 ${outcomeWrap}`} role="status" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <span className={`text-xs font-bold uppercase tracking-wider ${outcomeText}`}>
              {advice.badge}
            </span>
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Selected: <strong className="text-[var(--text-primary)]">{activePreset.title}</strong>
            </span>
          </div>

          <div className="mt-4">
            <h4 className="text-lg font-bold text-[var(--text-primary)] sm:text-xl">{advice.title}</h4>
            <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-[var(--text-secondary)]">{advice.advice}</p>

            <div className="mt-4 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">Required Safety Steps</p>
              <ul className="space-y-2">
                {advice.rules.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-[var(--text-primary)]">
                    <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${outcomeText}`} aria-hidden="true" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-sm text-[var(--text-secondary)]">
            <span>Still unsure or experiencing adverse symptoms?</span>
            <a
              href={`tel:${pharmacy.phone}`}
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--brand-primary)] hover:underline"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              Call Pharmacist ({pharmacy.phone})
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
