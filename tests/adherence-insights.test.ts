import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildAdherenceInsights,
  type InsightsDoseLog,
  type InsightsDailyLog,
} from "../app/lib/services/adherence-insights";

const TODAY = "2026-12-16"; // Wednesday

function dose(
  medicineName: string,
  date: string,
  time: string,
  status: string,
  prescriptionId = "rx-1",
): InsightsDoseLog {
  return { prescriptionId, medicineName, scheduledDate: date, scheduledTime: time, status };
}

function daily(date: string, status: string): InsightsDailyLog {
  return { takenOn: date, status };
}

describe("Adherence insights - rates", () => {
  it("counts taken and late as adherent", () => {
    const insights = buildAdherenceInsights({
      doseLogs: [
        dose("Amoxicillin", TODAY, "08:00", "taken"),
        dose("Amoxicillin", TODAY, "20:00", "late"),
        dose("Amoxicillin", "2026-12-15", "08:00", "missed"),
      ],
      dailyLogs: [],
      windowDays: 30,
    });
    assert.equal(insights.totalLogged, 3);
    assert.equal(insights.adherenceRate, 67);
  });

  it("reports null rate when nothing was logged", () => {
    const insights = buildAdherenceInsights({
      doseLogs: [],
      dailyLogs: [],
      windowDays: 30,
    });
    assert.equal(insights.adherenceRate, null);
    assert.equal(insights.enoughHistory, false);
  });

  it("blends both adherence layers into the overall rate", () => {
    const insights = buildAdherenceInsights({
      doseLogs: [dose("Metformin", TODAY, "08:00", "taken")],
      dailyLogs: [daily("2026-12-15", "missed")],
      windowDays: 30,
    });
    assert.equal(insights.totalLogged, 2);
    assert.equal(insights.adherenceRate, 50);
  });
});

describe("Adherence insights - per-medicine bars", () => {
  it("sorts medicines worst-first with per-med rates", () => {
    const insights = buildAdherenceInsights({
      doseLogs: [
        dose("Metformin", TODAY, "08:00", "taken", "rx-1"),
        dose("Metformin", "2026-12-15", "08:00", "taken", "rx-1"),
        dose("Amoxicillin", TODAY, "08:00", "missed", "rx-2"),
        dose("Amoxicillin", "2026-12-15", "08:00", "skipped", "rx-2"),
      ],
      dailyLogs: [],
      windowDays: 30,
    });
    assert.equal(insights.meds.length, 2);
    assert.equal(insights.meds[0].medicineName, "Amoxicillin"); // 0% first
    assert.equal(insights.meds[0].rate, 0);
    assert.equal(insights.meds[0].logged, 2);
    assert.equal(insights.meds[1].rate, 100);
    assert.equal(insights.meds[1].adherent, 2);
  });
});

describe("Adherence insights - weekday pattern", () => {
  it("maps dates to Mon-Sun buckets", () => {
    const insights = buildAdherenceInsights({
      doseLogs: [
        dose("Metformin", "2026-12-14", "08:00", "taken"), // Monday
        dose("Metformin", "2026-12-14", "20:00", "missed"), // Monday
        dose("Metformin", "2026-12-16", "08:00", "taken"), // Wednesday
      ],
      dailyLogs: [],
      windowDays: 30,
    });
    const monday = insights.weekdays.find((d) => d.label === "Mon");
    const wednesday = insights.weekdays.find((d) => d.label === "Wed");
    assert.ok(monday && wednesday);
    assert.equal(monday.logged, 2);
    assert.equal(monday.rate, 50);
    assert.equal(wednesday.logged, 1);
    assert.equal(wednesday.rate, 100);
  });

  it("includes daily logs in weekday stats", () => {
    const insights = buildAdherenceInsights({
      doseLogs: [],
      dailyLogs: [daily("2026-12-14", "taken")], // Monday
      windowDays: 30,
    });
    assert.equal(insights.weekdays.find((d) => d.label === "Mon")?.logged, 1);
  });
});

describe("Adherence insights - time-of-day pattern", () => {
  it("buckets per-dose logs and excludes daily logs (no time)", () => {
    const insights = buildAdherenceInsights({
      doseLogs: [
        dose("Metformin", TODAY, "08:00", "taken"),
        dose("Metformin", "2026-12-15", "08:00", "taken"),
        dose("Metformin", "2026-12-14", "08:00", "taken"),
        dose("Metformin", "2026-12-13", "08:00", "taken"),
        dose("Metformin", TODAY, "20:00", "missed"),
        dose("Metformin", "2026-12-15", "20:00", "missed"),
        dose("Metformin", "2026-12-14", "20:00", "missed"),
        dose("Metformin", "2026-12-13", "20:00", "missed"),
      ],
      dailyLogs: [daily("2026-12-12", "taken")],
      windowDays: 30,
    });
    const morning = insights.timeOfDay.find((t) => t.label === "Morning");
    const evening = insights.timeOfDay.find((t) => t.label === "Evening");
    assert.ok(morning && evening);
    assert.equal(morning.logged, 4); // daily log did not leak into time buckets
    assert.equal(morning.rate, 100);
    assert.equal(evening.logged, 4);
    assert.equal(evening.rate, 0);
  });

  it("claims a hardest time of day only when the gap is meaningful", () => {
    const strong = buildAdherenceInsights({
      doseLogs: [
        dose("Metformin", TODAY, "08:00", "taken"),
        dose("Metformin", "2026-12-15", "08:00", "taken"),
        dose("Metformin", "2026-12-14", "08:00", "taken"),
        dose("Metformin", "2026-12-13", "08:00", "taken"),
        dose("Metformin", TODAY, "20:00", "missed"),
        dose("Metformin", "2026-12-15", "20:00", "missed"),
        dose("Metformin", "2026-12-14", "20:00", "taken"),
        dose("Metformin", "2026-12-13", "20:00", "missed"),
      ],
      dailyLogs: [],
      windowDays: 30,
    });
    assert.ok(strong.hardestTimeOfDay);
    assert.equal(strong.hardestTimeOfDay.label, "evening");
    assert.equal(strong.hardestTimeOfDay.rate, 25);
    assert.equal(strong.hardestTimeOfDay.versusLabel, "morning");
    assert.equal(strong.hardestTimeOfDay.versusRate, 100);

    // Same volume but tiny gap -> no claim.
    const weak = buildAdherenceInsights({
      doseLogs: [
        dose("Metformin", TODAY, "08:00", "taken"),
        dose("Metformin", "2026-12-15", "08:00", "taken"),
        dose("Metformin", "2026-12-14", "08:00", "taken"),
        dose("Metformin", "2026-12-13", "08:00", "missed"),
        dose("Metformin", TODAY, "20:00", "taken"),
        dose("Metformin", "2026-12-15", "20:00", "taken"),
        dose("Metformin", "2026-12-14", "20:00", "taken"),
        dose("Metformin", "2026-12-13", "20:00", "missed"),
      ],
      dailyLogs: [],
      windowDays: 30,
    });
    assert.equal(weak.hardestTimeOfDay, null); // 75% vs 75%
  });

  it("never claims a pattern without enough bucket history", () => {
    const insights = buildAdherenceInsights({
      doseLogs: [
        dose("Metformin", TODAY, "08:00", "taken"),
        dose("Metformin", TODAY, "20:00", "missed"), // only 1 log each
      ],
      dailyLogs: [],
      windowDays: 30,
    });
    assert.equal(insights.hardestTimeOfDay, null);
    assert.equal(insights.enoughHistory, false); // 2 logs < 5
  });
});
