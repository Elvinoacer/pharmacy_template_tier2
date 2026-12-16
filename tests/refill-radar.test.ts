import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  classifyRisk,
  computeRadarItem,
  daysBetween,
  estimateDaysRemaining,
  isActionable,
  radarHeadline,
  sortRadarItems,
  RISK_META,
} from "../app/lib/services/refill-radar";

const NOW = new Date("2026-12-16T09:00:00Z");

function daysAgo(n: number): Date {
  return new Date(NOW.getTime() - n * 86400000);
}

function daysAhead(n: number): Date {
  return new Date(NOW.getTime() + n * 86400000);
}

describe("Refill Radar risk classification", () => {
  it("classifies the 7/3/1-style risk bands", () => {
    assert.equal(classifyRisk(0), "out");
    assert.equal(classifyRisk(-2), "out");
    assert.equal(classifyRisk(1), "critical");
    assert.equal(classifyRisk(3), "critical");
    assert.equal(classifyRisk(4), "soon");
    assert.equal(classifyRisk(7), "soon");
    assert.equal(classifyRisk(8), "watch");
    assert.equal(classifyRisk(14), "watch");
    assert.equal(classifyRisk(15), "ok");
    // Unknown estimates never claim a false emergency.
    assert.equal(classifyRisk(null), "watch");
  });

  it("computes whole-day differences across calendar days", () => {
    assert.equal(daysBetween(daysAgo(10), NOW), 10);
    assert.equal(daysBetween(NOW, daysAhead(5)), 5);
  });
});

describe("Refill Radar conservative estimates", () => {
  it("prefers the earliest run-out signal (fill-based)", () => {
    const { daysRemaining, basis } = estimateDaysRemaining(
      {
        prescriptionId: "rx-1",
        medicineName: "Amlodipine",
        dosage: "1 tablet once daily",
        daysSupply: 10,
        lastFilledAt: daysAgo(9),
        nextRefillDue: daysAhead(21),
        quantity: null,
        unitsTaken: null,
        unitsPerDay: null,
      },
      NOW,
    );
    assert.equal(daysRemaining, 1);
    assert.equal(basis, "current-pack");
  });

  it("falls back to usage-based maths when no fill exists", () => {
    const { daysRemaining, basis } = estimateDaysRemaining(
      {
        prescriptionId: "rx-2",
        medicineName: "Metformin",
        dosage: "1 tablet twice daily",
        daysSupply: null,
        lastFilledAt: null,
        nextRefillDue: null,
        quantity: 60,
        unitsTaken: 40,
        unitsPerDay: 2,
      },
      NOW,
    );
    assert.equal(daysRemaining, 10);
    assert.equal(basis, "usage");
  });

  it("uses nextRefillDue as the last resort", () => {
    const { daysRemaining, basis } = estimateDaysRemaining(
      {
        prescriptionId: "rx-3",
        medicineName: "Salbutamol",
        dosage: null,
        daysSupply: null,
        lastFilledAt: null,
        nextRefillDue: daysAhead(6),
        quantity: null,
        unitsTaken: null,
        unitsPerDay: null,
      },
      NOW,
    );
    assert.equal(daysRemaining, 6);
    assert.equal(basis, "refill-date");
  });

  it("reports unknown honestly when nothing is known", () => {
    const { daysRemaining, basis } = estimateDaysRemaining(
      {
        prescriptionId: "rx-4",
        medicineName: "Mystery",
        dosage: null,
        daysSupply: null,
        lastFilledAt: null,
        nextRefillDue: null,
        quantity: null,
        unitsTaken: null,
        unitsPerDay: null,
      },
      NOW,
    );
    assert.equal(daysRemaining, null);
    assert.equal(basis, "unknown");
  });

  it("never suggests more days than the current pack covers", () => {
    const item = computeRadarItem(
      {
        prescriptionId: "rx-5",
        medicineName: "Insulin",
        dosage: "10 units twice daily",
        daysSupply: 5,
        lastFilledAt: daysAgo(7),
        nextRefillDue: daysAhead(30),
        quantity: null,
        unitsTaken: null,
        unitsPerDay: null,
      },
      NOW,
    );
    assert.equal(item.risk, "out");
    assert.ok(item.note.includes("already be finished"));
  });
});

describe("Refill Radar presentation rules", () => {
  it("sorts by urgency, unknown estimates last inside their band", () => {
    const sorted = sortRadarItems([
      {
        prescriptionId: "a",
        medicineName: "Ok med",
        dosage: null,
        daysRemaining: 30,
        runOutDate: null,
        risk: "ok",
        basis: "current-pack",
        note: "",
      },
      {
        prescriptionId: "b",
        medicineName: "Out med",
        dosage: null,
        daysRemaining: 0,
        runOutDate: null,
        risk: "out",
        basis: "current-pack",
        note: "",
      },
      {
        prescriptionId: "c",
        medicineName: "Unknown med",
        dosage: null,
        daysRemaining: null,
        runOutDate: null,
        risk: "watch",
        basis: "unknown",
        note: "",
      },
    ]);
    assert.deepEqual(
      sorted.map((i) => i.prescriptionId),
      ["b", "c", "a"],
    );
  });

  it("only out / critical / soon items are actionable", () => {
    for (const risk of ["out", "critical", "soon"] as const) {
      assert.equal(isActionable({ risk } as never), true);
    }
    for (const risk of ["watch", "ok"] as const) {
      assert.equal(isActionable({ risk } as never), false);
    }
  });

  it("headlines lead with the strongest problem", () => {
    const mk = (risk: "out" | "critical" | "soon" | "ok", id: string) => ({
      prescriptionId: id,
      medicineName: id,
      dosage: null,
      daysRemaining: 1,
      runOutDate: null,
      risk,
      basis: "current-pack" as const,
      note: "",
    });
    assert.equal(radarHeadline([mk("out", "a"), mk("soon", "b")]).startsWith("1 medicine has likely run out"), true);
    assert.equal(radarHeadline([mk("soon", "a"), mk("soon", "b")]), "2 medicines run out this week.");
    assert.equal(radarHeadline([mk("ok", "a")]), "You're stocked up — nothing runs out this week.");
  });

  it("every risk band ships a plain-language action", () => {
    for (const meta of Object.values(RISK_META)) {
      assert.ok(meta.label.length > 3);
      assert.ok(meta.action.length > 3);
    }
  });
});
