"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Download,
  Printer,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Pill,
  RefreshCw,
  Info,
  Check,
  X,
  StickyNote,
  User,
  ShoppingBag,
  Sun,
  Sunset,
  Moon,
  HeartPulse,
  Flame,
  Filter,
  CheckCheck,
  CalendarDays,
  ListTodo,
} from "lucide-react";
import { toast } from "@/app/components/Toaster";
import { useTenantBrand } from "@/app/components/TenantBrand";
import { formatDate } from "@/app/lib/time";
import type {
  MedicationCalendarMonthView,
  CalendarDayData,
  CalendarDoseSlot,
} from "@/app/lib/services/medication-calendar";

export function MedicationCalendarView({
  initialData,
}: {
  initialData: MedicationCalendarMonthView;
}) {
  const brand = useTenantBrand();
  const [data, setData] = useState<MedicationCalendarMonthView>(initialData);
  const [loading, setLoading] = useState(false);
  const [selectedDay, setSelectedDay] = useState<CalendarDayData | null>(() => {
    return initialData.days.find((d) => d.isToday) || initialData.days[0] || null;
  });
  const [activeDoseModal, setActiveDoseModal] = useState<CalendarDoseSlot | null>(null);
  const [loggingStatus, setLoggingStatus] = useState<string | null>(null);
  const [doseNote, setDoseNote] = useState("");
  const [viewMode, setViewMode] = useState<"month" | "week" | "agenda">("agenda");
  const [timeFilter, setTimeFilter] = useState<"all" | "morning" | "afternoon" | "evening">("all");

  useEffect(() => {
    if (window.matchMedia("(min-width: 640px)").matches) setViewMode("month");
  }, []);

  async function loadMonth(year: number, month: number) {
    setLoading(true);
    try {
      const res = await fetch(`/api/portal/calendar?year=${year}&month=${month}`);
      if (!res.ok) throw new Error("Failed to load calendar");
      const json: MedicationCalendarMonthView = await res.json();
      setData(json);
      const todayInNewMonth = json.days.find((d) => d.isToday) || json.days[0] || null;
      setSelectedDay(todayInNewMonth);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error loading calendar");
    } finally {
      setLoading(false);
    }
  }

  function prevMonth() {
    let newMonth = data.month - 1;
    let newYear = data.year;
    if (newMonth < 1) {
      newMonth = 12;
      newYear -= 1;
    }
    loadMonth(newYear, newMonth);
  }

  function nextMonth() {
    let newMonth = data.month + 1;
    let newYear = data.year;
    if (newMonth > 12) {
      newMonth = 1;
      newYear += 1;
    }
    loadMonth(newYear, newMonth);
  }

  function jumpToToday() {
    const now = new Date();
    loadMonth(now.getFullYear(), now.getMonth() + 1);
  }

  async function handleLogDose(
    prescriptionId: string,
    status: "taken" | "late" | "missed" | "skipped",
    timeOfDay?: string
  ) {
    setLoggingStatus(status);
    try {
      const dateToLog = selectedDay?.dateStr || new Date().toISOString().slice(0, 10);
      const res = await fetch("/api/portal/adherence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prescriptionId,
          status,
          takenOn: dateToLog,
          scheduledTime: timeOfDay || undefined,
          notes: doseNote.trim() || undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed to update dose status");

      const labels: Record<string, string> = {
        taken: "Dose confirmed as taken! Great job staying on track. ✨",
        late: "Dose logged as late.",
        missed: "Dose recorded as missed.",
        skipped: "Dose recorded as skipped.",
      };
      toast.success(labels[status] || `Dose marked as ${status}`);
      setActiveDoseModal(null);
      setDoseNote("");
      loadMonth(data.year, data.month);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update dose");
    } finally {
      setLoggingStatus(null);
    }
  }

  // Week view calculation
  const weekDays = (() => {
    if (!selectedDay) return data.days.slice(0, 7);
    const dayIndex = data.days.findIndex((d) => d.dateStr === selectedDay.dateStr);
    if (dayIndex === -1) return data.days.slice(0, 7);
    const startOfWeek = Math.max(0, dayIndex - selectedDay.dayOfWeek);
    return data.days.slice(startOfWeek, startOfWeek + 7);
  })();

  const weekDayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const leadingBlanks = data.days.length > 0 ? data.days[0].dayOfWeek : 0;

  // Group doses by time of day
  function getTimeSlotCategory(timeStr: string): "morning" | "afternoon" | "evening" {
    const hour = parseInt(timeStr.split(":")[0], 10) || 8;
    if (hour < 12) return "morning";
    if (hour < 17) return "afternoon";
    return "evening";
  }

  const filteredSelectedDoses = (selectedDay?.doses || []).filter((d) => {
    if (timeFilter === "all") return true;
    return getTimeSlotCategory(d.timeOfDay) === timeFilter;
  });

  return (
    <div className="min-w-0 space-y-6">
      {/* ── TOP CONTROL BAR ── */}
      <div className="flex flex-col gap-4 rounded-3xl border border-[var(--border-subtle)] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="grid w-full grid-cols-1 gap-3 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          {/* Month Navigator */}
          <div className="flex w-full items-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-1 shadow-2xs sm:w-auto">
            <button
              onClick={prevMonth}
              disabled={loading}
              className="min-h-11 min-w-11 rounded-xl p-2 text-[var(--text-secondary)] hover:bg-white hover:text-[var(--text-primary)] disabled:opacity-50 transition"
              title="Previous Month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-0 flex-1 px-3 text-center text-sm font-bold text-[var(--text-primary)] sm:flex-none">
              {data.monthLabel}
            </span>
            <button
              onClick={nextMonth}
              disabled={loading}
              className="min-h-11 min-w-11 rounded-xl p-2 text-[var(--text-secondary)] hover:bg-white hover:text-[var(--text-primary)] disabled:opacity-50 transition"
              title="Next Month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={jumpToToday}
            className="min-h-11 min-w-11 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2 text-sm font-bold text-[var(--brand-primary)] hover:bg-[var(--brand-soft)] shadow-2xs transition"
          >
            Today
          </button>

          {/* View Mode Switcher */}
          <div className="flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-1 shadow-2xs">
            <button
              onClick={() => setViewMode("month")}
              className={`hidden items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition sm:flex ${
                viewMode === "month"
                  ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] shadow-2xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              <span>Month</span>
            </button>
            <button
              onClick={() => setViewMode("week")}
              className={`hidden items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition sm:flex ${
                viewMode === "week"
                  ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] shadow-2xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>Week</span>
            </button>
            <button
              onClick={() => setViewMode("agenda")}
              className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                viewMode === "agenda"
                  ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] shadow-2xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <ListTodo className="h-3.5 w-3.5" />
              <span>Agenda</span>
            </button>
          </div>
        </div>

        {/* Sync & Export CTA buttons */}
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          <a
            href="/api/portal/calendar?export=ics"
            download
            className="min-h-11 min-w-11 inline-flex items-center gap-2 rounded-xl border border-[var(--brand-primary)]/25 bg-[var(--brand-soft)] px-4 py-2 text-sm font-bold text-[var(--brand-primary)] hover:bg-[var(--brand-soft)] shadow-2xs transition"
            title="Download iCal (.ics) to sync alarms with Apple Calendar, Google Calendar or Outlook"
          >
            <Download className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
            <span>Sync to Phone (.ics)</span>
          </a>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] shadow-2xs transition"
            title="Print a clean wallet/fridge card of your schedule"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Card</span>
          </button>
        </div>
      </div>

      {/* ── KPI METRICS RIBBON ── */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-4 sm:p-5 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[var(--text-secondary)]">Monthly Adherence</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span
                className={`text-2xl sm:text-3xl font-extrabold ${
                  data.overallMonthAdherence >= 85
                    ? "text-[var(--status-success)]"
                    : data.overallMonthAdherence >= 70
                    ? "text-amber-600"
                    : "text-rose-600"
                }`}
              >
                {data.overallMonthAdherence}%
              </span>
              <span className="text-sm text-[var(--text-tertiary)]">target 85%+</span>
            </div>
          </div>
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
              data.overallMonthAdherence >= 85
                ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            <HeartPulse className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-4 sm:p-5 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[var(--text-secondary)]">Doses Confirmed</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-[var(--status-success)]">
                {data.totalTakenMonth}
              </span>
              <span className="text-sm text-[var(--text-tertiary)]">of {data.totalScheduledMonth}</span>
            </div>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--status-success-soft)] text-[var(--status-success)]">
            <CheckCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-4 sm:p-5 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[var(--text-secondary)]">Missed Doses</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-rose-600">
                {data.totalMissedMonth}
              </span>
              <span className="text-sm text-[var(--text-tertiary)]">past due</span>
            </div>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
            <AlertCircle className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--brand-primary)]/25 bg-gradient-to-br from-[var(--brand-soft)] to-[var(--bg-surface)] p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[var(--brand-primary)]">Med Sync Status</span>
            <RefreshCw className="h-4 w-4 text-[var(--brand-primary)]" />
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">Align all chronic refills to 1 day</p>
          <Link
            href="/portal/sync"
            className="min-h-11 min-w-11 mt-2 inline-flex items-center gap-1 text-sm font-extrabold text-[var(--brand-primary)] hover:underline"
          >
            Manage Med Sync →
          </Link>
        </div>
      </div>

      {/* ── MAIN CALENDAR DISPLAY & DETAIL PANEL ── */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* LEFT 2 COLS: VISUAL CALENDAR */}
        <div className="lg:col-span-2 rounded-3xl border border-[var(--border-subtle)] bg-white p-4 sm:p-6 shadow-xs">
          {/* Days of week header */}
          <div className="mb-3 hidden grid-cols-7 text-center text-sm font-bold uppercase tracking-wider text-[var(--text-tertiary)] sm:grid">
            {weekDayNames.map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          {/* VIEW: MONTH GRID */}
          {viewMode === "month" && (
            <div className="hidden grid-cols-7 gap-2 sm:grid">
              {Array.from({ length: leadingBlanks }).map((_, idx) => (
                <div
                  key={`blank-${idx}`}
                  className="h-20 sm:h-24 rounded-2xl bg-[var(--bg-surface-subtle)]/60 border border-dashed border-black/5"
                />
              ))}

              {data.days.map((day) => {
                const isSelected = selectedDay?.dateStr === day.dateStr;
                const hasRefill = day.refills.length > 0;

                return (
                  <button
                    key={day.dateStr}
                    onClick={() => setSelectedDay(day)}
                    className={`h-20 sm:h-24 rounded-2xl p-2 sm:p-2 text-left flex flex-col justify-between transition relative border ${
                      isSelected
                        ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] ring-2 ring-[var(--brand-primary)]/25 shadow-xs"
                        : day.isToday
                        ? "border-[var(--status-success)]/45 bg-[var(--status-success-soft)]"
                        : "border-[#f0f4f2] bg-white hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-subtle)]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center justify-center text-sm font-bold ${
                          day.isToday
                            ? "h-5 w-5 rounded-full bg-[var(--brand-primary)] text-[var(--brand-on-primary)] shadow-2xs"
                            : isSelected
                            ? "text-[var(--brand-primary)] font-extrabold"
                            : "text-[var(--text-primary)]"
                        }`}
                      >
                        {day.dayOfMonth}
                      </span>

                      {day.adherencePercentage !== null && (
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            day.adherencePercentage === 100
                              ? "bg-[var(--status-success)]"
                              : day.adherencePercentage >= 50
                              ? "bg-amber-500"
                              : "bg-rose-500"
                          }`}
                        />
                      )}
                    </div>

                    <div className="space-y-1 overflow-hidden">
                      {hasRefill && (
                        <div className="truncate rounded px-1 py-0.5 text-sm font-bold bg-purple-100 text-purple-900 flex items-center gap-0.5">
                          <RefreshCw className="h-2 w-2 shrink-0" />
                          <span>Refill</span>
                        </div>
                      )}

                      {day.doses.slice(0, 2).map((dose, idx) => (
                        <div
                          key={idx}
                          className={`truncate rounded px-1 py-0.5 text-sm font-medium flex items-center gap-1 ${
                            dose.status === "taken" || dose.status === "late"
                              ? "bg-[var(--status-success-soft)] text-[var(--status-success)] font-semibold"
                              : dose.status === "missed"
                              ? "bg-rose-100 text-rose-900 font-semibold"
                              : dose.status === "skipped"
                              ? "bg-slate-100 text-slate-700"
                              : "bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                          }`}
                        >
                          <span className="font-mono text-sm font-bold">{dose.timeOfDay}</span>
                          <span className="truncate">{dose.medicineName}</span>
                        </div>
                      ))}

                      {day.doses.length > 2 && (
                        <span className="block text-sm font-bold text-[var(--text-tertiary)] pl-1">
                          +{day.doses.length - 2} more
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* VIEW: WEEK STRIP */}
          {viewMode === "week" && (
            <div className="hidden grid-cols-7 gap-2 sm:grid">
              {weekDays.map((day) => {
                const isSelected = selectedDay?.dateStr === day.dateStr;
                return (
                  <button
                    key={day.dateStr}
                    onClick={() => setSelectedDay(day)}
                    className={`h-48 rounded-2xl p-3 text-left flex flex-col justify-between transition border ${
                      isSelected
                        ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] ring-2 ring-[var(--brand-primary)]/25 shadow-xs"
                        : day.isToday
                        ? "border-[var(--status-success)]/45 bg-[var(--status-success-soft)]"
                        : "border-[#f0f4f2] bg-white hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm uppercase font-bold text-[var(--text-tertiary)]">
                          {weekDayNames[day.dayOfWeek]}
                        </span>
                        <span
                          className={`inline-flex items-center justify-center text-sm font-bold ${
                            day.isToday
                              ? "h-5 w-5 rounded-full bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                              : "text-[var(--text-primary)]"
                          }`}
                        >
                          {day.dayOfMonth}
                        </span>
                      </div>

                      <div className="mt-2 space-y-1">
                        {day.doses.map((dose, idx) => (
                          <div
                            key={idx}
                            className={`rounded p-1 text-sm ${
                              dose.status === "taken"
                                ? "bg-[var(--status-success-soft)] text-[var(--status-success)] font-bold"
                                : dose.status === "missed"
                                ? "bg-rose-100 text-rose-900 font-bold"
                                : "bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                            }`}
                          >
                            <span className="font-mono text-sm font-bold block">
                              {dose.timeOfDay}
                            </span>
                            <span className="truncate block">{dose.medicineName}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <span className="text-sm font-bold text-[var(--text-tertiary)]">
                      {day.doses.length} dose{day.doses.length === 1 ? "" : "s"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* VIEW: AGENDA TIMELINE */}
          {viewMode === "agenda" && (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {data.days
                .filter((d) => d.doses.length > 0 || d.refills.length > 0)
                .map((day) => (
                  <button
                    key={day.dateStr}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition ${
                      selectedDay?.dateStr === day.dateStr
                        ? "border-[var(--brand-primary)] bg-[var(--brand-soft)]"
                        : "border-[var(--border-subtle)] bg-white hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-black/5 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[var(--text-primary)]">
                          {formatDate(new Date(day.dateStr + "T00:00:00Z"))}
                        </span>
                        {day.isToday && (
                          <span className="rounded-full bg-[var(--status-success-soft)] px-2 py-0.5 text-sm font-bold text-[var(--status-success)]">
                            Today
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-[var(--text-secondary)]">
                        {day.takenDoses}/{day.totalDoses} taken
                      </span>
                    </div>

                    <div className="mt-3 grid sm:grid-cols-2 gap-2">
                      {day.doses.map((dose, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl p-2 text-sm flex items-center justify-between border ${
                            dose.status === "taken"
                              ? "bg-[var(--status-success-soft)] border-[var(--status-success)]/30 text-[var(--status-success)]"
                              : dose.status === "missed"
                              ? "bg-rose-50 border-rose-200 text-rose-900"
                              : "bg-white border-[var(--border-subtle)] text-[var(--text-primary)]"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-[var(--brand-primary)]">
                              {dose.timeOfDay}
                            </span>
                            <span className="font-bold">{dose.medicineName}</span>
                          </div>
                          <span className="capitalize text-sm font-semibold">
                            {dose.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </button>
                ))}
            </div>
          )}

          {/* Color legend footer */}
          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-black/5 pt-4 text-sm text-[var(--text-secondary)]">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[var(--status-success)]" />
              <span>Taken</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-amber-500" />
              <span>Late</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-500" />
              <span>Missed</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-slate-300" />
              <span>Skipped</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-purple-500" />
              <span>Refill Milestone</span>
            </div>
          </div>
        </div>

        {/* RIGHT COL: SELECTED DAY DOSAGE DETAIL & QUICK ACTION PANEL */}
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between border-b border-black/5 pb-3">
              <div>
                <span className="text-sm font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                  Daily Checklist
                </span>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">
                  {selectedDay
                    ? formatDate(new Date(selectedDay.dateStr + "T00:00:00Z"))
                    : "Select a Date"}
                </h3>
              </div>

              {selectedDay?.isToday && (
                <span className="rounded-full bg-[var(--status-success-soft)] px-3 py-1 text-sm font-bold text-[var(--status-success)]">
                  Today
                </span>
              )}
            </div>

            {/* Time period filter pills */}
            <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setTimeFilter("all")}
                className={`rounded-xl px-3 py-1 text-sm font-bold transition ${
                  timeFilter === "all"
                    ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setTimeFilter("morning")}
                className={`flex items-center gap-1 rounded-xl px-3 py-1 text-sm font-semibold transition ${
                  timeFilter === "morning"
                    ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                }`}
              >
                <Sun className="h-3 w-3" /> Morning
              </button>
              <button
                onClick={() => setTimeFilter("afternoon")}
                className={`flex items-center gap-1 rounded-xl px-3 py-1 text-sm font-semibold transition ${
                  timeFilter === "afternoon"
                    ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                }`}
              >
                <Sunset className="h-3 w-3" /> Afternoon
              </button>
              <button
                onClick={() => setTimeFilter("evening")}
                className={`flex items-center gap-1 rounded-xl px-3 py-1 text-sm font-semibold transition ${
                  timeFilter === "evening"
                    ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                }`}
              >
                <Moon className="h-3 w-3" /> Evening
              </button>
            </div>

            {/* Refill alerts on this day */}
            {selectedDay && selectedDay.refills.length > 0 && (
              <div className="mt-4 space-y-2">
                {selectedDay.refills.map((refill, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-purple-200 bg-purple-50/60 p-4 flex items-start justify-between gap-2"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-purple-900">
                        <RefreshCw className="h-3.5 w-3.5" />
                        {refill.type === "refill_due" ? "Refill Due Date" : "Refill Pickup Ready"}
                      </span>
                      <p className="mt-0.5 font-bold text-sm text-[var(--text-primary)]">{refill.medicineName}</p>
                      {refill.rxReference && (
                        <p className="text-sm text-[var(--text-secondary)]">Rx Ref: {refill.rxReference}</p>
                      )}
                    </div>
                    <Link
                      href={`/portal/refills/new?prescriptionId=${refill.prescriptionId}`}
                      className="min-h-11 min-w-11 rounded-xl bg-purple-700 px-3 py-2 text-sm font-bold text-white hover:bg-purple-800 transition"
                    >
                      Refill Now
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {/* Daily Doses checklist */}
            <div className="mt-4 space-y-3">
              {filteredSelectedDoses.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-6 text-center text-sm text-[var(--text-tertiary)]">
                  No medications scheduled for this time slot.
                </div>
              ) : (
                filteredSelectedDoses.map((dose, idx) => {
                  const statusBorder: Record<string, string> = {
                    taken: "border-[var(--status-success)]/30 bg-[var(--status-success-soft)]",
                    late: "border-amber-200 bg-amber-50/40",
                    missed: "border-rose-200 bg-rose-50/40",
                    skipped: "border-slate-200 bg-slate-50",
                    pending: "border-[var(--border-subtle)] bg-white",
                    unknown: "border-amber-200 bg-amber-50/20",
                  };

                  return (
                    <div
                      key={idx}
                      className={`rounded-2xl border p-4 transition space-y-3 ${
                        statusBorder[dose.status] || "border-[var(--border-subtle)] bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 font-mono text-sm font-bold text-[var(--brand-primary)]">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{dose.timeOfDay}</span>
                            {dose.label && <span>· {dose.label}</span>}
                          </div>
                          <h4 className="mt-1 font-bold text-sm text-[var(--text-primary)]">{dose.medicineName}</h4>
                          {dose.dosage && (
                            <p className="text-sm text-[var(--text-secondary)] mt-0.5">{dose.dosage}</p>
                          )}
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-bold ${
                            dose.status === "taken"
                              ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                              : dose.status === "late"
                              ? "bg-amber-100 text-amber-900"
                              : dose.status === "missed"
                              ? "bg-rose-100 text-rose-900"
                              : dose.status === "skipped"
                              ? "bg-slate-100 text-slate-800"
                              : "bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                          }`}
                        >
                          {dose.status === "taken" && <CheckCircle2 className="h-3.5 w-3.5" />}
                          {dose.status === "missed" && <AlertCircle className="h-3.5 w-3.5" />}
                          {dose.status === "late" && <Clock className="h-3.5 w-3.5" />}
                          {dose.status === "skipped" && <XCircle className="h-3.5 w-3.5" />}
                          <span className="capitalize">{dose.status}</span>
                        </span>
                      </div>

                      {dose.notes && (
                        <p className="text-sm text-[var(--text-secondary)] italic bg-black/5 rounded-xl px-3 py-2">
                          Note: {dose.notes}
                        </p>
                      )}

                      {/* Quick 1-tap Actions */}
                      <div className="flex items-center justify-between border-t border-black/5 pt-2 text-sm">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              handleLogDose(dose.prescriptionId, "taken", dose.timeOfDay)
                            }
                            disabled={loggingStatus !== null}
                            className="rounded-xl bg-[var(--status-success)] px-3 py-2 text-sm font-bold text-[var(--brand-on-primary)] hover:opacity-90 transition"
                          >
                            <Check className="h-3.5 w-3.5 inline mr-1" />
                            Taken
                          </button>
                          <button
                            onClick={() =>
                              handleLogDose(dose.prescriptionId, "late", dose.timeOfDay)
                            }
                            disabled={loggingStatus !== null}
                            className="rounded-xl bg-amber-500 px-3 py-2 text-sm font-bold text-white hover:bg-amber-600 transition"
                          >
                            Late
                          </button>
                          <button
                            onClick={() =>
                              handleLogDose(dose.prescriptionId, "skipped", dose.timeOfDay)
                            }
                            disabled={loggingStatus !== null}
                            className="rounded-xl bg-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300 transition"
                          >
                            Skip
                          </button>
                        </div>

                        <button
                          onClick={() => {
                            setActiveDoseModal(dose);
                            setDoseNote(dose.notes || "");
                          }}
                          className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] transition"
                        >
                          <StickyNote className="h-3.5 w-3.5 inline mr-1" />
                          Note
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Adherence Tip Footer */}
          <div className="mt-6 rounded-2xl bg-[var(--brand-soft)] p-4 border border-[var(--brand-primary)]/20 text-sm text-[var(--brand-primary)]">
            <span className="font-bold text-[var(--text-primary)] block">💡 Missed Dose Safety Reminder</span>
            If you miss a dose, take it as soon as you remember. If it is almost time for your next scheduled dose, skip the missed dose and resume your normal schedule. Never take double doses.
          </div>
        </div>
      </div>

      {/* ── PRINT-ONLY MEDICATION REGIMEN CARD ── */}
      <div className="hidden print:block print:p-6 print:bg-white text-black font-sans">
        <div className="border-b-2 border-black pb-4 mb-4 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold">{brand.name} — Medication Regimen Card</h1>
            <p className="text-sm text-gray-700">Patient: {data.customerName}</p>
          </div>
          <div className="text-right text-sm">
            <p>Printed: {new Date().toLocaleDateString()}</p>
            <p>Emergency Hotline: +254 700 000 000</p>
          </div>
        </div>

        <h3 className="font-bold text-sm mb-2 uppercase tracking-wide">Daily Medication Dosing Plan</h3>
        <table className="w-full text-left text-sm border border-gray-300 mb-6">
          <thead>
            <tr className="bg-gray-100 border-b border-gray-300">
              <th className="p-2">Time</th>
              <th className="p-2">Medication Name</th>
              <th className="p-2">Dosage Instructions</th>
              <th className="p-2">Special Notes</th>
            </tr>
          </thead>
          <tbody>
            {(selectedDay?.doses || []).map((d, i) => (
              <tr key={i} className="border-b border-gray-200">
                <td className="p-2 font-mono font-bold">{d.timeOfDay}</td>
                <td className="p-2 font-bold">{d.medicineName}</td>
                <td className="p-2">{d.dosage || "Standard dose"}</td>
                <td className="p-2 text-gray-600">{d.label || "Take with water"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── DOSE NOTE MODAL ── */}
      {activeDoseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-5 shadow-[var(--elev-3)] sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                Dose log note: {activeDoseModal.medicineName}
              </h3>
              <button
                type="button"
                onClick={() => setActiveDoseModal(null)}
                aria-label="Close modal"
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Dose slot: {selectedDay?.dateStr} at {activeDoseModal.timeOfDay}
            </p>

            <textarea
              value={doseNote}
              onChange={(e) => setDoseNote(e.target.value)}
              placeholder="e.g. Taken after lunch, mild dizziness noted..."
              rows={3}
              className="mt-4 w-full rounded-2xl border border-[var(--border-subtle)] p-3 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
            />

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                onClick={() => setActiveDoseModal(null)}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  handleLogDose(
                    activeDoseModal.prescriptionId,
                    activeDoseModal.status === "pending"
                      ? "taken"
                      : (activeDoseModal.status as any),
                    activeDoseModal.timeOfDay
                  )
                }
                disabled={loggingStatus !== null}
                className="rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
              >
                Save & Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
