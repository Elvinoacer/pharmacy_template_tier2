"use client";

import { useState } from "react";
import { useTenantHref } from "../TenantLink";
import Link from "next/link";
import { AtmosphericCanvas } from "@/app/components/motion";
import {
  Activity,
  Heart,
  Scale,
  Thermometer,
  ShieldCheck,
  Building2,
  PhoneCall,
  Stethoscope,
  Microscope,
  Ambulance,
  Gauge,
  Info,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import {
  classifyBloodPressure,
  classifyBloodGlucose,
  calculateAndClassifyBmi,
  classifyTemperature,
  AUTHORIZED_KENYAN_POCT_SERVICES,
  SCREENING_VS_DIAGNOSIS_PRINCIPLES,
  KENYAN_REFERRAL_DESTINATIONS,
} from "@/app/lib/screening-utils";
import { useTenantBrand } from "@/app/components/TenantBrand";

const fieldClass =
  "min-h-12 w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-soft)] md:text-sm";

function severityClasses(severity: string) {
  if (severity === "critical" || severity === "danger") {
    return {
      card: "border-[var(--status-danger)] bg-[var(--status-danger-soft)]",
      pill: "bg-[var(--status-danger-solid)] text-white",
    };
  }
  if (severity === "warning") {
    return {
      card: "border-[var(--status-warning)] bg-[var(--status-warning-soft)]",
      pill: "bg-[var(--status-warning)] text-[var(--brand-on-primary)]",
    };
  }
  return {
    card: "border-[var(--status-success)] bg-[var(--status-success-soft)]",
    pill: "bg-[var(--status-success)] text-[var(--brand-on-primary)]",
  };
}

export function HealthScreeningHub() {
  const screeningHref = useTenantHref("/services/health-screenings");
  const contactHref = useTenantHref("/contact");
  const brand = useTenantBrand();

  const [systolic, setSystolic] = useState<string>("120");
  const [diastolic, setDiastolic] = useState<string>("80");
  const [bloodGlucose, setBloodGlucose] = useState<string>("5.4");
  const [glucoseUnit, setGlucoseUnit] = useState<string>("mmol/L");
  const [fastingStatus, setFastingStatus] = useState<string>("fasting");
  const [weightKg, setWeightKg] = useState<string>("68");
  const [heightCm, setHeightCm] = useState<string>("172");
  const [tempC, setTempC] = useState<string>("36.6");

  const bpResult = classifyBloodPressure(
    systolic ? parseInt(systolic, 10) : null,
    diastolic ? parseInt(diastolic, 10) : null
  );
  const bgResult = classifyBloodGlucose(
    bloodGlucose ? parseFloat(bloodGlucose) : null,
    glucoseUnit,
    fastingStatus
  );
  const bmiResult = calculateAndClassifyBmi(
    weightKg ? parseFloat(weightKg) : null,
    heightCm ? parseFloat(heightCm) : null
  );
  const tempResult = classifyTemperature(tempC ? parseFloat(tempC) : null);

  const [activeTab, setActiveTab] = useState<"services" | "calculator" | "principles" | "referrals">("services");
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<string>("all");
  const [referralSearch, setReferralSearch] = useState<string>("");

  const applyPreset = (type: "healthy" | "prehypertension" | "diabetes_flag" | "fever") => {
    if (type === "healthy") {
      setSystolic("118"); setDiastolic("76"); setBloodGlucose("5.2"); setGlucoseUnit("mmol/L");
      setFastingStatus("fasting"); setWeightKg("65"); setHeightCm("170"); setTempC("36.6");
    } else if (type === "prehypertension") {
      setSystolic("136"); setDiastolic("86"); setBloodGlucose("5.8"); setGlucoseUnit("mmol/L");
      setFastingStatus("fasting"); setWeightKg("82"); setHeightCm("172"); setTempC("36.7");
    } else if (type === "diabetes_flag") {
      setSystolic("142"); setDiastolic("90"); setBloodGlucose("8.6"); setGlucoseUnit("mmol/L");
      setFastingStatus("fasting"); setWeightKg("88"); setHeightCm("168"); setTempC("36.8");
    } else if (type === "fever") {
      setSystolic("115"); setDiastolic("75"); setBloodGlucose("5.0"); setGlucoseUnit("mmol/L");
      setFastingStatus("random"); setWeightKg("70"); setHeightCm("175"); setTempC("38.8");
    }
  };

  const filteredServices = AUTHORIZED_KENYAN_POCT_SERVICES.filter((s) => {
    if (selectedServiceCategory === "all") return true;
    if (selectedServiceCategory === "vitals") {
      return ["blood_pressure", "bmi_weight", "temperature", "pulse_oximetry"].includes(s.type);
    }
    if (selectedServiceCategory === "metabolic") {
      return ["blood_glucose", "lipid_panel", "hba1c", "urinalysis"].includes(s.type);
    }
    if (selectedServiceCategory === "poct") {
      return ["malaria_rdt", "hiv_screening", "lipid_panel", "hba1c", "urinalysis"].includes(s.type);
    }
    return true;
  });

  const filteredHospitals = KENYAN_REFERRAL_DESTINATIONS.hospitals.filter((h) =>
    h.name.toLowerCase().includes(referralSearch.toLowerCase()) ||
    h.area.toLowerCase().includes(referralSearch.toLowerCase()) ||
    h.type.toLowerCase().includes(referralSearch.toLowerCase())
  );

  const bpTone = severityClasses(bpResult.severity);
  const bgTone = severityClasses(bgResult.severity);
  const tempTone = severityClasses(tempResult.severity);

  return (
    <div className="space-y-12">
      {/* Intro card with above-the-fold CTA */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--brand-primary)]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Kenyan Good Pharmacy Practice (GPP) &amp; PPB Aligned</span>
            </div>
            <h2
              className="text-2xl font-bold tracking-tight text-[var(--text-primary)] md:text-3xl"
              style={{ fontFamily: "var(--font-display), serif" }}
            >
              Health Screenings &amp; Preventive Care
            </h2>
            <p className="max-w-[68ch] text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
              Accessible walk-in vital checks, metabolic screening, and authorized point-of-care rapid tests conducted by licensed pharmacists using calibrated medical devices.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5 sm:gap-3">
            <Link href={screeningHref} className="btn-primary min-h-10 px-4 text-sm sm:min-h-11 sm:px-5">
              <CalendarCheck className="h-4 w-4" aria-hidden="true" /> Book a Screening
            </Link>
            <Link href={contactHref} className="btn-ghost min-h-10 w-auto px-4 text-sm sm:min-h-11 sm:px-5">
              <PhoneCall className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" /> Call {brand.name}
            </Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-5 text-sm sm:mt-7 sm:pt-6 lg:grid-cols-4">
          {[
            { icon: Heart, title: "Blood Pressure", sub: "Walk-in 5-min check" },
            { icon: Activity, title: "Glucose & HbA1c", sub: "Instant capillary POCT" },
            { icon: Scale, title: "BMI & Weight", sub: "Precision stadiometer" },
            { icon: Building2, title: "Clinical Referrals", sub: "Hospitals, Labs & EMS" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-2.5 sm:gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)] sm:h-10 sm:w-10">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[var(--text-primary)]">{item.title}</p>
                  <p className="truncate text-xs text-[var(--text-secondary)]">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        data-lenis-prevent-horizontal
        className="flex flex-nowrap items-center gap-2 overflow-x-auto border-b border-[var(--border-subtle)] pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-x-visible"
        role="tablist"
        aria-label="Screening sections"
      >
        {([
          ["services", `Screening Services (${AUTHORIZED_KENYAN_POCT_SERVICES.length})`, Activity],
          ["calculator", "Interactive Vitals Screener", Gauge],
          ["principles", "Screening vs Diagnosis", Info],
          ["referrals", "Kenyan Referral Network", Building2],
        ] as const).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => setActiveTab(id)}
            className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold transition sm:min-h-10 sm:gap-2 sm:px-4 sm:text-sm ${
              activeTab === id
                ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: Services */}
      {activeTab === "services" && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xl font-bold text-[var(--text-primary)]">Authorized Pharmacy Screenings</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Conducted under Kenyan Pharmacy &amp; Poisons Board (PPB) Good Pharmacy Practice standards.
              </p>
            </div>
            <div
              data-lenis-prevent-horizontal
              className="flex flex-nowrap gap-1.5 overflow-x-auto rounded-xl bg-[var(--bg-surface-subtle)] p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap"
            >
              {([
                ["all", "All Services"],
                ["vitals", "Core Vitals"],
                ["metabolic", "Metabolic & Lipids"],
                ["poct", "Rapid POCT"],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selectedServiceCategory === id}
                  onClick={() => setSelectedServiceCategory(id)}
                  className={`min-h-9 shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition sm:min-h-10 sm:px-3.5 ${
                    selectedServiceCategory === id
                      ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                      : "text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {filteredServices.map((service, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-6"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                      {service.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" /> PPB Verified
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-[var(--text-primary)]">{service.title}</h4>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{service.description}</p>

                  <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 text-xs">
                    <p>
                      <strong className="text-[var(--text-primary)]">Clinical Purpose: </strong>
                      <span className="text-[var(--text-secondary)]">{service.clinicalUtility}</span>
                    </p>
                    <p>
                      <strong className="text-[var(--text-primary)]">Standard Target: </strong>
                      <span className="clinical-num font-semibold text-[var(--status-success)]">{service.normalRange}</span>
                    </p>
                    <p>
                      <strong className="text-[var(--status-warning)]">Referral Threshold: </strong>
                      <span className="text-[var(--text-secondary)]">{service.referralCriteria}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <span className="text-xs text-[var(--text-tertiary)]">Equipment: {service.equipment.split(" ")[0]}</span>
                  <Link
                    href={screeningHref}
                    className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
                  >
                    Book Check <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="relative isolate overflow-hidden rounded-2xl border border-[#273140] bg-[var(--surface-dark-band)] p-5 text-[#f1f5f9] sm:p-8">
            <AtmosphericCanvas variant="vault" twinkle />
            <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-6">
              <div className="max-w-2xl space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#273140] bg-[#16263b] px-3 py-0.5 text-xs font-semibold text-[#96c6fc]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Staff Qualifications &amp; Calibration
                </div>
                <h3 className="text-lg font-bold text-[#f1f5f9]">Standard Operating Procedures &amp; Equipment Maintenance</h3>
                <p className="text-sm leading-relaxed text-[#c8d2de]">
                  All screening equipment at {brand.name} is routinely calibrated in compliance with KEBS and PPB Good Pharmacy Practice. Tests are performed exclusively by registered Pharmacists and certified Pharmaceutical Technologists.
                </p>
              </div>
              <Link
                href={screeningHref}
                className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#96c6fc] px-5 text-sm font-bold text-[#0b1524] transition hover:bg-[#b8d9fd] sm:min-h-11 sm:px-6"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" /> Book Screening Session
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Interactive Vitals Screener */}
      {activeTab === "calculator" && (
        <div className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-8">
          <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xl font-bold text-[var(--text-primary)]">Interactive Vitals Screener &amp; BMI Monitor</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Enter your measurements to see clinical classifications and guidance. For screening only — not a diagnosis.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {([
                ["healthy", "Healthy Vitals"],
                ["prehypertension", "Elevated BP"],
                ["diabetes_flag", "High Glucose"],
                ["fever", "Fever Flag"],
              ] as const).map(([preset, label]) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="min-h-11 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:p-5 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Input Measurements</p>

              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Heart className="h-4 w-4 text-[var(--status-danger)]" aria-hidden="true" /> Blood Pressure (mmHg)
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="bp-sys" className="mb-1 block text-xs text-[var(--text-secondary)]">Systolic (Upper)</label>
                    <input id="bp-sys" type="number" inputMode="numeric" value={systolic} onChange={(e) => setSystolic(e.target.value)} placeholder="120" className={`${fieldClass} clinical-num`} />
                  </div>
                  <div>
                    <label htmlFor="bp-dia" className="mb-1 block text-xs text-[var(--text-secondary)]">Diastolic (Lower)</label>
                    <input id="bp-dia" type="number" inputMode="numeric" value={diastolic} onChange={(e) => setDiastolic(e.target.value)} placeholder="80" className={`${fieldClass} clinical-num`} />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="bg-val" className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Activity className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" /> Blood Glucose
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input id="bg-val" type="number" inputMode="decimal" step="0.1" value={bloodGlucose} onChange={(e) => setBloodGlucose(e.target.value)} placeholder="Value" className={`${fieldClass} clinical-num`} />
                  <select aria-label="Glucose unit" value={glucoseUnit} onChange={(e) => setGlucoseUnit(e.target.value)} className={fieldClass}>
                    <option value="mmol/L">mmol/L</option>
                    <option value="mg/dL">mg/dL</option>
                  </select>
                  <select aria-label="Fasting status" value={fastingStatus} onChange={(e) => setFastingStatus(e.target.value)} className={fieldClass}>
                    <option value="fasting">Fasting</option>
                    <option value="random">Random</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Scale className="h-4 w-4 text-[var(--status-info)]" aria-hidden="true" /> Body Metrics
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="metric-wt" className="mb-1 block text-xs text-[var(--text-secondary)]">Weight (kg)</label>
                    <input id="metric-wt" type="number" inputMode="decimal" step="0.5" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} placeholder="68" className={`${fieldClass} clinical-num`} />
                  </div>
                  <div>
                    <label htmlFor="metric-ht" className="mb-1 block text-xs text-[var(--text-secondary)]">Height (cm)</label>
                    <input id="metric-ht" type="number" inputMode="numeric" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} placeholder="172" className={`${fieldClass} clinical-num`} />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="metric-temp" className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Thermometer className="h-4 w-4 text-[var(--status-success)]" aria-hidden="true" /> Body Temperature (°C)
                </label>
                <input id="metric-temp" type="number" inputMode="decimal" step="0.1" value={tempC} onChange={(e) => setTempC(e.target.value)} placeholder="36.6" className={`${fieldClass} clinical-num`} />
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7" aria-live="polite">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Live Clinical Feedback</p>

              <div className={`rounded-xl border p-4 ${bpTone.card}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-[var(--text-primary)]">
                    <Heart className="h-4 w-4 text-[var(--status-danger)]" aria-hidden="true" /> Blood Pressure
                  </span>
                  <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${bpTone.pill}`}>{bpResult.label}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{bpResult.guidance}</p>
              </div>

              <div className={`rounded-xl border p-4 ${bgTone.card}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-[var(--text-primary)]">
                    <Activity className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" /> Blood Glucose
                  </span>
                  <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${bgTone.pill}`}>{bgResult.label}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{bgResult.guidance}</p>
              </div>

              <div className="space-y-2 rounded-xl border border-[var(--status-info)] bg-[var(--status-info-soft)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-[var(--text-primary)]">
                    <Scale className="h-4 w-4 text-[var(--status-info)]" aria-hidden="true" /> Body Mass Index (BMI)
                  </span>
                  {bmiResult.bmi && (
                    <span className="clinical-num rounded-full bg-[var(--bg-surface)] px-3 py-0.5 text-xs font-bold text-[var(--status-info)]">
                      {bmiResult.bmi} kg/m² ({bmiResult.category.replace(/_/g, " ")})
                    </span>
                  )}
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{bmiResult.guidance}</p>
                {bmiResult.idealWeightRange && (
                  <p className="clinical-num text-xs font-semibold text-[var(--text-primary)]">
                    Target weight for {heightCm} cm: {bmiResult.idealWeightRange.minKg} – {bmiResult.idealWeightRange.maxKg} kg
                  </p>
                )}
              </div>

              <div className={`rounded-xl border p-4 ${tempTone.card}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-[var(--text-primary)]">
                    <Thermometer className="h-4 w-4 text-[var(--status-success)]" aria-hidden="true" /> Body Temperature
                  </span>
                  <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${tempTone.pill}`}>{tempResult.label}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{tempResult.guidance}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Principles */}
      {activeTab === "principles" && (
        <div className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-8">
          <div className="max-w-[68ch] space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--status-warning-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--status-warning)]">
              <Info className="h-4 w-4" aria-hidden="true" /> Foundational Healthcare Principle
            </span>
            <h3 className="text-2xl font-bold text-[var(--text-primary)]">
              {SCREENING_VS_DIAGNOSIS_PRINCIPLES.coreDistinction}
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {SCREENING_VS_DIAGNOSIS_PRINCIPLES.explanation}
            </p>
          </div>

          <div className="afyvia-scroll-x rounded-xl border border-[var(--border-subtle)]">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
                <tr>
                  <th className="p-4 font-bold text-[var(--text-primary)]">Pharmacy Health Screening</th>
                  <th className="p-4 font-bold text-[var(--text-primary)]">Definitive Medical Diagnosis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <tr>
                  <td className="p-4 text-[var(--text-secondary)]">
                    <strong className="block text-[var(--text-primary)]">Preliminary Assessment</strong>
                    Identifies physiological deviations (e.g. BP 148/92, glucose 8.4 mmol/L) in asymptomatic individuals.
                  </td>
                  <td className="p-4 text-[var(--text-secondary)]">
                    <strong className="block text-[var(--text-primary)]">Comprehensive Diagnostic Workup</strong>
                    Conducted by a physician through full medical history, clinical exam, and specialized imaging/labs.
                  </td>
                </tr>
                <tr>
                  <td className="p-4 text-[var(--text-secondary)]">
                    <strong className="block text-[var(--text-primary)]">Frontline Accessibility</strong>
                    Walk-in, rapid, low barrier to entry in the local community with immediate preliminary findings.
                  </td>
                  <td className="p-4 text-[var(--text-secondary)]">
                    <strong className="block text-[var(--text-primary)]">Definitive Treatment Planning</strong>
                    Determines underlying etiology, clinical disease staging, and initiates prescribed long-term therapy.
                  </td>
                </tr>
                <tr>
                  <td className="p-4 text-[var(--text-secondary)]">
                    <strong className="block text-[var(--text-primary)]">Triage &amp; Referral Trigger</strong>
                    Flags individuals who require formal physician evaluation or laboratory confirmation.
                  </td>
                  <td className="p-4 text-[var(--text-secondary)]">
                    <strong className="block text-[var(--text-primary)]">Formal Patient Care Plan</strong>
                    Coordinated across clinics, specialist practices, hospital inpatient units, and allied health.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {SCREENING_VS_DIAGNOSIS_PRINCIPLES.keyTenets.map((tenet, i) => (
              <div key={i} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
                <h4 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                  <span>{tenet.title}</span>
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">{tenet.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Referrals & Emergency */}
      {activeTab === "referrals" && (
        <div className="space-y-6">
          <div className="space-y-4 rounded-2xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] p-5 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--status-danger-solid)] text-white">
                <Ambulance className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">24/7 Kenyan Emergency &amp; EMS Hotlines</h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Immediate dispatch for chest pain, stroke symptoms, breathing difficulty, or hypertensive emergencies.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {KENYAN_REFERRAL_DESTINATIONS.emergencyServices.map((ems, idx) => (
                <div key={idx} className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <span className="block text-xs font-bold uppercase tracking-wider text-[var(--status-danger)]">
                    {ems.tollFree ? "Toll-Free Emergency" : "Certified 24/7 EMS"}
                  </span>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{ems.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{ems.description}</p>
                  <a
                    href={`tel:${ems.number.replace(/[^0-9+]/g, "")}`}
                    className="clinical-num mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--status-danger-solid)] px-3.5 text-xs font-bold text-white hover:opacity-90"
                  >
                    <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" /> Call {ems.number}
                  </a>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">Referral Hospitals &amp; Medical Centres</h3>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Pre-configured destinations for secondary and tertiary care escalation.
                </p>
              </div>
              <input
                type="search"
                inputMode="search"
                aria-label="Filter referral hospitals"
                placeholder="Filter hospital or area…"
                value={referralSearch}
                onChange={(e) => setReferralSearch(e.target.value)}
                className={`${fieldClass} sm:max-w-xs`}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredHospitals.map((h, i) => (
                <div key={i} className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
                  <span className="inline-flex rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                    {h.type}
                  </span>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{h.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{h.area}</p>
                  <a
                    href={`tel:${h.contact.replace(/[^0-9+]/g, "")}`}
                    className="clinical-num inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                  >
                    <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" /> {h.contact}
                  </a>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-6">
              <div className="flex items-center gap-2">
                <Microscope className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
                <h4 className="text-sm font-bold text-[var(--text-primary)]">Accredited Diagnostic Laboratories</h4>
              </div>
              <div className="space-y-3">
                {KENYAN_REFERRAL_DESTINATIONS.laboratories.map((lab, i) => (
                  <div key={i} className="space-y-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 text-xs">
                    <p className="font-bold text-[var(--text-primary)]">{lab.name}</p>
                    <p className="text-[var(--text-secondary)]">{lab.type} · {lab.area}</p>
                    <p className="clinical-num font-semibold text-[var(--brand-primary)]">Tel: {lab.contact}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-6">
              <div className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
                <h4 className="text-sm font-bold text-[var(--text-primary)]">Specialist Referral Disciplines</h4>
              </div>
              <div className="space-y-3">
                {KENYAN_REFERRAL_DESTINATIONS.specialists.map((spec, i) => (
                  <div key={i} className="space-y-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 text-xs">
                    <p className="font-bold text-[var(--text-primary)]">{spec.specialty}</p>
                    <p className="leading-relaxed text-[var(--text-secondary)]">{spec.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
