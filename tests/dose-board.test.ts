import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bucketForTime,
  buildTodayBoard,
  type BoardPrescriptionInput,
  type BoardDoseLogInput,
} from "../app/lib/services/dose-board";

const TODAY = "2026-12-16"; // Wednesday
const YESTERDAY = "2026-12-15";

function rx(overrides: Partial<BoardPrescriptionInput> = {}): BoardPrescriptionInput {
  return {
    id: "rx-1",
    medicineName: "Amoxicillin",
    dosage: "1 tablet twice daily",
    startDate: null,
    endDate: null,
    schedule: null,
    doseSchedule: [
      { id: "sch-1", timeOfDay: "08:00", label: "Morning", active: true },
      { id: "sch-2", timeOfDay: "20:00", label: "Evening", active: true },
    ],
    ...overrides,
  };
}

function log(overrides: Partial<BoardDoseLogInput> = {}): BoardDoseLogInput {
  return {
    prescriptionId: "rx-1",
    scheduleId: "sch-1",
    scheduledDate: TODAY,
    scheduledTime: "08:00",
    status: "taken",
    recordedBy: "customer",
    notes: null,
    confirmedAt: new Date("2026-12-16T05:05:00Z"),
    ...overrides,
  };
}

describe("Today dose board - time bucketing", () => {
  it("assigns slots to morning/afternoon/evening/bedtime buckets", () => {
    assert.equal(bucketForTime("05:00"), "morning");
    assert.equal(bucketForTime("08:00"), "morning");
    assert.equal(bucketForTime("11:59"), "morning");
    assert.equal(bucketForTime("12:00"), "afternoon");
    assert.equal(bucketForTime("16:59"), "afternoon");
    assert.equal(bucketForTime("17:00"), "evening");
    assert.equal(bucketForTime("20:59"), "evening");
    assert.equal(bucketForTime("21:00"), "bedtime");
    assert.equal(bucketForTime("04:59"), "bedtime");
  });
});

describe("Today dose board - status derivation", () => {
  it("marks past-unlogged slots as due, future slots as pending", () => {
    const board = buildTodayBoard({
      prescriptions: [rx()],
      doseLogs: [],
      todayStr: TODAY,
      yesterdayStr: YESTERDAY,
      nowMinutes: 10 * 60,
    });

    assert.equal(board.totalDoses, 2);
    const morning = board.buckets.find((b) => b.key === "morning");
    const evening = board.buckets.find((b) => b.key === "evening");
    assert.ok(morning && evening, "morning and evening buckets exist");
    assert.equal(morning.doses[0].status, "due");
    assert.equal(evening.doses[0].status, "pending");
    assert.equal(board.dueUnlogged, 1);
    assert.equal(board.headline, "1 dose still to log");
    assert.equal(board.allClear, false);
  });

  it("uses the existing log status when one exists", () => {
    const board = buildTodayBoard({
      prescriptions: [rx()],
      doseLogs: [
        log({ scheduleId: "sch-1", scheduledTime: "08:00", status: "taken" }),
        log({ scheduleId: "sch-2", scheduledTime: "20:00", status: "skipped" }),
      ],
      todayStr: TODAY,
      yesterdayStr: YESTERDAY,
      nowMinutes: 10 * 60,
    });

    assert.equal(board.buckets.find((b) => b.key === "morning")?.doses[0].status, "taken");
    assert.equal(board.buckets.find((b) => b.key === "evening")?.doses[0].status, "skipped");
    assert.equal(board.loggedDoses, 2);
    assert.equal(board.allClear, true);
  });

  it("counts late as logged and adherent", () => {
    const board = buildTodayBoard({
      prescriptions: [rx()],
      doseLogs: [log({ scheduleId: "sch-1", scheduledTime: "08:00", status: "late" })],
      todayStr: TODAY,
      yesterdayStr: YESTERDAY,
      nowMinutes: 10 * 60,
    });
    assert.equal(board.takenDoses, 1);
    assert.equal(board.loggedDoses, 1);
  });
});

describe("Today dose board - honest next-due and headline", () => {
  it("announces the next upcoming dose when nothing is overdue", () => {
    const board = buildTodayBoard({
      prescriptions: [rx()],
      doseLogs: [log({ scheduleId: "sch-1", scheduledTime: "08:00", status: "taken" })],
      todayStr: TODAY,
      yesterdayStr: YESTERDAY,
      nowMinutes: 10 * 60,
    });
    assert.equal(board.dueUnlogged, 0);
    assert.equal(board.headline, "Next: Amoxicillin at 20:00");
    assert.equal(board.nextDue?.timeOfDay, "20:00");
  });

  it("reports an empty board honestly", () => {
    const board = buildTodayBoard({
      prescriptions: [],
      doseLogs: [],
      todayStr: TODAY,
      yesterdayStr: YESTERDAY,
      nowMinutes: 10 * 60,
    });
    assert.equal(board.hasSchedule, false);
    assert.equal(board.totalDoses, 0);
    assert.equal(board.headline, "Nothing scheduled today");
  });

  it("pluralises the due count", () => {
    const board = buildTodayBoard({
      prescriptions: [rx(), rx({ id: "rx-2", medicineName: "Metformin" })],
      doseLogs: [],
      todayStr: TODAY,
      yesterdayStr: YESTERDAY,
      nowMinutes: 10 * 60,
    });
    assert.equal(board.dueUnlogged, 2);
    assert.equal(board.headline, "2 doses still to log");
  });
});

describe("Today dose board - prescription windows and honesty", () => {
  it("excludes prescriptions that ended yesterday", () => {
    const board = buildTodayBoard({
      prescriptions: [rx({ endDate: new Date(YESTERDAY + "T00:00:00Z") })],
      doseLogs: [],
      todayStr: TODAY,
      yesterdayStr: YESTERDAY,
      nowMinutes: 10 * 60,
    });
    assert.equal(board.totalDoses, 0);
  });

  it("excludes prescriptions that have not started yet", () => {
    const board = buildTodayBoard({
      prescriptions: [rx({ startDate: new Date("2026-12-17T00:00:00Z") })],
      doseLogs: [],
      todayStr: TODAY,
      yesterdayStr: YESTERDAY,
      nowMinutes: 10 * 60,
    });
    assert.equal(board.totalDoses, 0);
  });

  it("counts yesterday's unlogged slots without punishing them", () => {
    const board = buildTodayBoard({
      prescriptions: [rx()],
      doseLogs: [],
      todayStr: TODAY,
      yesterdayStr: YESTERDAY,
      nowMinutes: 10 * 60,
    });
    assert.equal(board.yesterdayUnlogged, 2);
  });

  it("does not count yesterday slots that were logged", () => {
    const board = buildTodayBoard({
      prescriptions: [rx()],
      doseLogs: [
        log({ scheduledDate: YESTERDAY, scheduledTime: "08:00" }),
        log({ scheduledDate: YESTERDAY, scheduledTime: "20:00", status: "skipped" }),
      ],
      todayStr: TODAY,
      yesterdayStr: YESTERDAY,
      nowMinutes: 10 * 60,
    });
    assert.equal(board.yesterdayUnlogged, 0);
  });

  it("falls back to dosage-formula parsing when no schedule rows exist", () => {
    const board = buildTodayBoard({
      prescriptions: [rx({ doseSchedule: [], dosage: "1 tablet twice daily" })],
      doseLogs: [],
      todayStr: TODAY,
      yesterdayStr: YESTERDAY,
      nowMinutes: 16 * 60,
    });
    assert.equal(board.totalDoses, 2);
    assert.ok(
      board.buckets.find((b) => b.key === "morning")?.doses.some((d) => d.timeOfDay === "08:00"),
    );
  });
});

describe("Today dose board - bucket aggregation", () => {
  it("groups doses into buckets with per-bucket counts", () => {
    const board = buildTodayBoard({
      prescriptions: [
        rx(),
        rx({
          id: "rx-2",
          medicineName: "Ibuprofen",
          doseSchedule: [
            { id: "sch-3", timeOfDay: "13:00", label: null, active: true },
            { id: "sch-4", timeOfDay: "22:00", label: "Bedtime", active: true },
          ],
        }),
      ],
      doseLogs: [log({ scheduleId: "sch-1", scheduledTime: "08:00", status: "taken" })],
      todayStr: TODAY,
      yesterdayStr: YESTERDAY,
      nowMinutes: 10 * 60,
    });

    assert.equal(board.totalDoses, 4);
    const morning = board.buckets.find((b) => b.key === "morning");
    const afternoon = board.buckets.find((b) => b.key === "afternoon");
    const bedtime = board.buckets.find((b) => b.key === "bedtime");
    assert.ok(morning && afternoon && bedtime);
    assert.equal(morning.total, 1);
    assert.equal(morning.adherent, 1);
    assert.equal(morning.logged, 1);
    assert.equal(afternoon.total, 1);
    assert.equal(bedtime.total, 1);
    assert.equal(board.takenDoses, 1);
  });
});
