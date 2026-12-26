"use client";

import { useState, useMemo } from "react";
import { useTenantHref } from "../TenantLink";
import Link from "next/link";
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  ArrowRight,
  ShieldAlert,
  Clock,
  Pill,
  Home,
  ChevronRight,
  Check,
  HelpCircle,
  Stethoscope,
  Copy,
  PhoneCall,
} from "lucide-react";
import {
  SELF_CARE_CONDITIONS_DATA,
  OTC_CATEGORIES_GUIDANCE,
  type SelfCareCondition,
} from "@/app/lib/otc-guidance";

export default function SelfCareTriageClient() {
  const contactHref = useTenantHref("/contact");
  const [activeTab, setActiveTab] = useState<"matrix" | "quiz">("matrix");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeConditionId, setActiveConditionId] = useState<string>(
    SELF_CARE_CONDITIONS_DATA[0]?.id || ""
  );
  const [copied, setCopied] = useState(false);

  const [quizSeverity, setQuizSeverity] = useState<"mild" | "moderate" | "severe">("mild");
  const [quizDuration, setQuizDuration] = useState<"short" | "medium" | "long">("short");
  const [quizRedFlags, setQuizRedFlags] = useState<boolean>(false);
  const [quizSpecialPop, setQuizSpecialPop] = useState<boolean>(false);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of SELF_CARE_CONDITIONS_DATA) {
      map.set(c.categorySlug, c.categoryName);
    }
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, []);

  const filteredConditions = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return SELF_CARE_CONDITIONS_DATA.filter((cond) => {
      const matchesCategory =
        selectedCategory === "all" || cond.categorySlug === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        cond.conditionName.toLowerCase().includes(q) ||
        cond.description.toLowerCase().includes(q) ||
        cond.selfCareSigns.some((s) => s.toLowerCase().includes(q)) ||
        cond.recommendedOtcTypes.some((r) => r.toLowerCase().includes(q)) ||
        cond.emergencyRedFlags.some((e) => e.toLowerCase().includes(q))
      );
    });
  }, [searchTerm, selectedCategory]);

  const activeCondition: SelfCareCondition | undefined = useMemo(() => {
    return (
      filteredConditions.find((c) => c.id === activeConditionId) ||
      filteredConditions[0] ||
      SELF_CARE_CONDITIONS_DATA[0]
    );
  }, [filteredConditions, activeConditionId]);

  const activeCategoryGuidance = activeCondition
    ? OTC_CATEGORIES_GUIDANCE[activeCondition.categorySlug]
    : null;

  const quizOutcome = useMemo(() => {
    if (quizRedFlags || quizSeverity === "severe") {
      return {
        tier: 3,
        badge: "Emergency / Urgent Care",
        title: "Seek Immediate Medical Attention",
        wrap: "border-[var(--status-danger)] bg-[var(--status-danger-soft)]",
        accent: "text-[var(--status-danger)]",
        btn: "bg-[var(--status-danger-solid)] text-white hover:opacity-90",
        desc: "Your symptoms indicate potential red-flag warning signs or severe intensity. Do not attempt home self-care. Call 999 or 112, or proceed to an emergency department immediately.",
        actionUrl: "/contact",
        actionText: "Emergency Contacts & Directions",
      };
    }
    if (quizDuration === "long" || quizSeverity === "moderate" || quizSpecialPop) {
      return {
        tier: 2,
        badge: "Pharmacist / GP Review",
        title: "Consult a Pharmacist or Doctor",
        wrap: "border-[var(--status-warning)] bg-[var(--status-warning-soft)]",
        accent: "text-[var(--status-warning)]",
        btn: "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]",
        desc: "Symptoms lasting over 7 days, moderate discomfort, or patients with underlying conditions or pregnancy should be evaluated by a healthcare professional before starting or continuing OTC treatments.",
        actionUrl: "/contact",
        actionText: "Talk to a Pharmacist",
      };
    }
    return {
      tier: 1,
      badge: "Safe for OTC Self-Care",
      title: "Appropriate for Home Self-Care",
      wrap: "border-[var(--status-success)] bg-[var(--status-success-soft)]",
      accent: "text-[var(--status-success)]",
      btn: "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]",
      desc: "Mild, short-term symptoms without red flags are suitable for home self-care with non-prescription OTC products, rest, and hydration. Re-evaluate if not improved within 3–7 days.",
      actionUrl: "/medicines",
      actionText: "Browse Recommended OTC Medicines",
    };
  }, [quizSeverity, quizDuration, quizRedFlags, quizSpecialPop]);

  const copySummary = () => {
    if (!activeCondition) return;
    const text =
      `Afyvia Pharmacy Self-Care Guidance for ${activeCondition.conditionName}:\n\n` +
      `Self-Care Appropriate: ${activeCondition.selfCareSigns.join(", ")}\n` +
      `Recommended OTC: ${activeCondition.recommendedOtcTypes.join(", ")}\n` +
      `Consult Pharmacist if: ${activeCondition.pharmacistConsultTriggers.join(", ")}\n` +
      `Seek Immediate Care (Red Flags): ${activeCondition.emergencyRedFlags.join(", ")}\n` +
      `Expected Recovery: ${activeCondition.expectedRecovery}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--elev-1)] sm:flex-row sm:items-center">
        <div className="grid w-full grid-cols-1 gap-1.5 rounded-xl bg-[var(--bg-surface-subtle)] p-1 sm:flex sm:w-auto" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "matrix"}
            onClick={() => setActiveTab("matrix")}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold transition ${
              activeTab === "matrix"
                ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                : "text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
            }`}
          >
            <Stethoscope className="h-4 w-4" aria-hidden="true" /> Condition &amp; Symptom Library
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "quiz"}
            onClick={() => setActiveTab("quiz")}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold transition ${
              activeTab === "quiz"
                ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                : "text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
            }`}
          >
            <HelpCircle className="h-4 w-4" aria-hidden="true" /> 30-Second Self-Care Quiz
          </button>
        </div>

        <span className="px-2 text-xs font-medium text-[var(--text-secondary)]">
          Pharmacist-reviewed clinical protocols
        </span>
      </div>

      {activeTab === "quiz" && (
        <div className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-8">
          <div>
            <span className="inline-flex rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
              Interactive Triage Screener
            </span>
            <h2
              className="mt-2 text-2xl font-bold text-[var(--text-primary)] md:text-3xl"
              style={{ fontFamily: "var(--font-display), serif" }}
            >
              Is Your Symptom Safe for Home Self-Care?
            </h2>
            <p className="mt-1 max-w-[68ch] text-sm text-[var(--text-secondary)]">
              Answer 4 quick clinical questions to determine whether you should use OTC medicine or seek professional care.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-5">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  1. How severe is your symptom / pain?
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {([
                    { id: "mild", label: "Mild", hint: "Tolerable / minor" },
                    { id: "moderate", label: "Moderate", hint: "Disrupts tasks" },
                    { id: "severe", label: "Severe", hint: "Extreme pain" },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={quizSeverity === opt.id}
                      onClick={() => setQuizSeverity(opt.id)}
                      className={`min-h-14 rounded-xl border p-3 text-center text-xs font-semibold transition ${
                        quizSeverity === opt.id
                          ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--text-primary)]"
                          : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)]"
                      }`}
                    >
                      <span className="block text-[var(--text-primary)]">{opt.label}</span>
                      <span className="mt-0.5 block font-normal text-[var(--text-tertiary)]">{opt.hint}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  2. How long have you experienced these symptoms?
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {([
                    { id: "short", label: "< 3 Days", hint: "Recent onset" },
                    { id: "medium", label: "3–7 Days", hint: "OTC limit" },
                    { id: "long", label: "> 7 Days", hint: "Prolonged" },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={quizDuration === opt.id}
                      onClick={() => setQuizDuration(opt.id)}
                      className={`min-h-14 rounded-xl border p-3 text-center text-xs font-semibold transition ${
                        quizDuration === opt.id
                          ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--text-primary)]"
                          : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)]"
                      }`}
                    >
                      <span className="block text-[var(--text-primary)]">{opt.label}</span>
                      <span className="mt-0.5 block font-normal text-[var(--text-tertiary)]">{opt.hint}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  3. Are you experiencing any red-flag symptoms?
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Chest pressure, trouble breathing, blood in stool/vomit, sudden worst headache, or infant &lt;3 months with fever.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={!quizRedFlags}
                    onClick={() => setQuizRedFlags(false)}
                    className={`min-h-12 rounded-xl border p-3 text-xs font-semibold transition ${
                      !quizRedFlags
                        ? "border-[var(--status-success)] bg-[var(--status-success-soft)] text-[var(--status-success)]"
                        : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    }`}
                  >
                    No Red Flags
                  </button>
                  <button
                    type="button"
                    aria-pressed={quizRedFlags}
                    onClick={() => setQuizRedFlags(true)}
                    className={`min-h-12 rounded-xl border p-3 text-xs font-semibold transition ${
                      quizRedFlags
                        ? "border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]"
                        : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    }`}
                  >
                    Yes, Has Red Flags
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  4. Patient Profile
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={!quizSpecialPop}
                    onClick={() => setQuizSpecialPop(false)}
                    className={`min-h-12 rounded-xl border p-3 text-xs font-semibold transition ${
                      !quizSpecialPop
                        ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--text-primary)]"
                        : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    }`}
                  >
                    Healthy Adult / Older Child
                  </button>
                  <button
                    type="button"
                    aria-pressed={quizSpecialPop}
                    onClick={() => setQuizSpecialPop(true)}
                    className={`min-h-12 rounded-xl border p-3 text-xs font-semibold transition ${
                      quizSpecialPop
                        ? "border-[var(--status-warning)] bg-[var(--status-warning-soft)] text-[var(--status-warning)]"
                        : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    }`}
                  >
                    Pregnant / Infant / Chronic Illness
                  </button>
                </div>
              </div>
            </div>

            <div className={`flex flex-col justify-between rounded-2xl border p-6 ${quizOutcome.wrap}`} role="status" aria-live="polite">
              <div>
                <span className={`inline-block rounded-full border border-current bg-[var(--bg-surface)] px-3 py-1 text-xs font-bold uppercase tracking-wider ${quizOutcome.accent}`}>
                  {quizOutcome.badge}
                </span>
                <h3
                  className="mt-3 text-2xl font-bold text-[var(--text-primary)]"
                  style={{ fontFamily: "var(--font-display), serif" }}
                >
                  {quizOutcome.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-primary)]">{quizOutcome.desc}</p>

                <div className="mt-6 space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">Severity:</span>
                    <strong className="capitalize text-[var(--text-primary)]">{quizSeverity}</strong>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">Duration:</span>
                    <strong className="text-[var(--text-primary)]">
                      {quizDuration === "short" ? "< 3 Days" : quizDuration === "medium" ? "3–7 Days" : "> 7 Days"}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">Red Flags:</span>
                    <strong className={quizRedFlags ? "text-[var(--status-danger)]" : "text-[var(--status-success)]"}>
                      {quizRedFlags ? "Present" : "None detected"}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-5 sm:flex-row">
                <Link
                  href={quizOutcome.actionUrl}
                  className={`inline-flex min-h-12 flex-1 items-center justify-center rounded-xl px-4 text-xs font-bold transition ${quizOutcome.btn}`}
                >
                  {quizOutcome.actionText} →
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveTab("matrix")}
                  className="btn-ghost min-h-12 px-4 text-xs"
                >
                  Condition Library
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "matrix" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] sm:p-5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" aria-hidden="true" />
              <input
                type="search"
                inputMode="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search symptom or condition"
                placeholder="Search symptom or condition (headache, fever, cough, acid reflux, rash…)"
                className="min-h-12 w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] py-2.5 pl-10 pr-4 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-soft)] md:text-sm"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={selectedCategory === "all"}
                onClick={() => setSelectedCategory("all")}
                className={`min-h-11 rounded-full border px-4 text-xs font-semibold transition ${
                  selectedCategory === "all"
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                }`}
              >
                All ({SELF_CARE_CONDITIONS_DATA.length})
              </button>
              {categories.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  aria-pressed={selectedCategory === c.slug}
                  onClick={() => setSelectedCategory(c.slug)}
                  className={`min-h-11 rounded-full border px-4 text-xs font-semibold transition ${
                    selectedCategory === c.slug
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                      : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-4">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Select Condition ({filteredConditions.length})
                </h2>
                <span className="text-xs text-[var(--text-tertiary)]">Tap to inspect</span>
              </div>

              {filteredConditions.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border-control)] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--text-secondary)]">
                  No conditions match &ldquo;{searchTerm}&rdquo;. Try clearing your search or use the quiz above.
                </div>
              ) : (
                <div data-lenis-prevent className="max-h-[720px] space-y-2.5 overflow-y-auto overscroll-contain pr-1">
                  {filteredConditions.map((cond) => {
                    const isActive = activeCondition?.id === cond.id;
                    return (
                      <button
                        key={cond.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setActiveConditionId(cond.id)}
                        className={`w-full rounded-xl border p-4 text-left transition ${
                          isActive
                            ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] shadow-[var(--elev-1)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="inline-flex rounded-full bg-[var(--bg-surface-subtle)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-primary)]">
                              {cond.categoryName}
                            </span>
                            <h3 className="mt-1.5 text-sm font-bold text-[var(--text-primary)]">{cond.conditionName}</h3>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                              {cond.description}
                            </p>
                          </div>
                          <ChevronRight
                            className={`mt-1 h-4 w-4 shrink-0 ${isActive ? "text-[var(--brand-primary)]" : "text-[var(--text-tertiary)]"}`}
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)]">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                    <Stethoscope className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[var(--text-primary)]">Need custom symptom guidance?</h4>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      Use our guided check-in to describe what you feel and get step-by-step next steps.
                    </p>
                    <Link
                      href={`/how-do-you-feel${activeCondition ? `?starter=${encodeURIComponent(activeCondition.conditionName)}` : ""}`}
                      className="mt-2 inline-flex min-h-11 items-center text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                    >
                      Start Symptom Check →
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {activeCondition && (
              <div className="space-y-5 lg:col-span-8">
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                        {activeCondition.categoryName}
                      </span>
                      <h2
                        className="mt-2 text-2xl font-bold text-[var(--text-primary)] md:text-3xl"
                        style={{ fontFamily: "var(--font-display), serif" }}
                      >
                        {activeCondition.conditionName}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)]">
                        <Clock className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
                        Recovery: {activeCondition.expectedRecovery}
                      </span>
                      <button
                        type="button"
                        onClick={copySummary}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                      >
                        {copied ? <Check className="h-3.5 w-3.5 text-[var(--status-success)]" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                    {activeCondition.description}
                  </p>
                </div>

                {/* Tier 1 */}
                <div className="rounded-2xl border border-[var(--status-success)] bg-[var(--status-success-soft)] p-5 sm:p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--status-success)] text-[var(--brand-on-primary)]">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--status-success)]">
                        Tier 1 · At-Home Care
                      </span>
                      <h3 className="text-lg font-bold text-[var(--text-primary)]">Appropriate for Self-Care</h3>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">Indications for Self-Care</h4>
                      <ul className="mt-2.5 space-y-2">
                        {activeCondition.selfCareSigns.map((sign, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-[var(--text-primary)]">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-success)]" />
                            <span>{sign}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">Recommended OTC Classes</h4>
                      <ul className="mt-2.5 space-y-2">
                        {activeCondition.recommendedOtcTypes.map((rec, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm font-medium text-[var(--text-primary)]">
                            <Pill className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {activeCondition.homeMeasures.length > 0 && (
                    <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-sm text-[var(--text-primary)]">
                      <Home className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
                      <div>
                        <strong>Supportive Home Measures: </strong>
                        {activeCondition.homeMeasures.join(" · ")}
                      </div>
                    </div>
                  )}
                </div>

                {/* Tier 2 */}
                <div className="rounded-2xl border border-[var(--status-warning)] bg-[var(--status-warning-soft)] p-5 sm:p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--status-warning)] text-[var(--brand-on-primary)]">
                      <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--status-warning)]">
                        Tier 2 · Professional Review
                      </span>
                      <h3 className="text-lg font-bold text-[var(--text-primary)]">When to Consult a Pharmacist or GP</h3>
                    </div>
                  </div>
                  <ul className="mt-4 grid gap-2 md:grid-cols-2">
                    {activeCondition.pharmacistConsultTriggers.map((trig, idx) => (
                      <li key={idx} className="flex items-start gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-sm text-[var(--text-primary)]">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-warning)]" />
                        <span>{trig}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tier 3 */}
                <div className="rounded-2xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] p-5 sm:p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--status-danger-solid)] text-white">
                      <AlertOctagon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--status-danger)]">
                        Tier 3 · Urgent / Emergency Care
                      </span>
                      <h3 className="text-lg font-bold text-[var(--text-primary)]">Red Flags — Seek Immediate Care</h3>
                    </div>
                  </div>
                  <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
                    DO NOT attempt home self-care. Call{" "}
                    <a href="tel:999" className="font-bold text-[var(--status-danger)] underline">999</a> or{" "}
                    <a href="tel:112" className="font-bold text-[var(--status-danger)] underline">112</a> (Poison Info:{" "}
                    <a href="tel:0800723253" className="font-bold text-[var(--status-danger)] underline">0800 723 253</a>) if you notice:
                  </p>
                  <ul className="mt-3 grid gap-2 md:grid-cols-2">
                    {activeCondition.emergencyRedFlags.map((flag, idx) => (
                      <li key={idx} className="flex items-start gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-sm font-medium text-[var(--text-primary)]">
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-danger)]" aria-hidden="true" />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a href="tel:999" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--status-danger-solid)] px-4 text-xs font-bold text-white">
                      <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" /> Call 999
                    </a>
                    <a href="tel:112" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--status-danger)] bg-[var(--bg-surface)] px-4 text-xs font-bold text-[var(--status-danger)]">
                      <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" /> Call 112
                    </a>
                  </div>
                </div>

                {activeCategoryGuidance && (
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-6">
                    <h3 className="text-base font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display), serif" }}>
                      Pharmacist Tips for {activeCondition.categoryName}
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                      {activeCategoryGuidance.pharmacistTips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-primary)]" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
                      <div>
                        <span className="text-xs font-medium text-[var(--text-tertiary)]">Featured Brands</span>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {activeCategoryGuidance.featuredBrands.map((b) => (
                            <span
                              key={b}
                              className="rounded-full bg-[var(--bg-surface-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]"
                            >
                              {b}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Link href={`/medicines/${activeCondition.categorySlug}`} className="btn-primary min-h-11 px-4 text-xs">
                          Shop {activeCondition.categoryName} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <Link href={contactHref} className="btn-ghost min-h-11 px-4 text-xs">
                          Ask a Pharmacist
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
