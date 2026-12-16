import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  planTwoStop,
  rankPharmacyOptions,
  type TripInventoryRow,
  type TripItem,
  type TripPharmacy,
} from "../app/lib/services/trip-planner";

function pharmacy(id: string, lat: number, lon: number, name = `Pharmacy ${id}`): TripPharmacy {
  return { id, slug: `ph-${id}`, name, city: "Nairobi", county: "Nairobi", latitude: lat, longitude: lon };
}

function row(
  id: string,
  ph: TripPharmacy,
  masterId: string,
  masterName: string,
  genericName: string,
  price: number,
): TripInventoryRow {
  return {
    inventoryId: `inv-${id}`,
    inventorySlug: `slug-${id}`,
    price,
    sellable: 5,
    masterId,
    masterName,
    genericName,
    strengthDisplay: "500 mg",
    pharmacy: ph,
  };
}

const ORIGIN = { latitude: -1.286, longitude: 36.817 }; // Nairobi

const METFORMIN: TripItem = {
  prescriptionId: "rx-met",
  medicineName: "Metformin",
  dosage: "1 tablet twice daily",
  masterId: "master-met",
  masterName: "Metformin",
  genericName: "metformin",
  strengthDisplay: "500 mg",
};

const AMLODIPINE: TripItem = {
  prescriptionId: "rx-aml",
  medicineName: "Amlodipine",
  dosage: "5 mg once daily",
  masterId: "master-aml",
  masterName: "Amlodipine",
  genericName: "amlodipine",
  strengthDisplay: "5 mg",
};

const PANADOL: TripItem = {
  prescriptionId: "rx-pan",
  medicineName: "Panadol",
  dosage: "1 tablet as needed",
  masterId: "master-pan",
  masterName: "Panadol",
  genericName: "paracetamol",
  strengthDisplay: "500 mg",
};

describe("One-Trip Planner ranking", () => {
  it("ranks coverage ahead of distance and price", () => {
    const near = pharmacy("near", -1.28, 36.81, "Near Pharmacy"); // closest
    const far = pharmacy("far", -1.45, 36.95, "Far Pharmacy");
    const rows = [
      row("1", near, "master-met", "Metformin", "metformin", 100),
      row("2", far, "master-met", "Metformin", "metformin", 50),
      row("3", far, "master-aml", "Amlodipine", "amlodipine", 60),
    ];
    const options = rankPharmacyOptions([METFORMIN, AMLODIPINE], rows, ORIGIN);
    assert.equal(options[0].pharmacy.id, "far");
    assert.equal(options[0].coveredCount, 2);
    assert.equal(options[0].coveragePct, 100);
    assert.equal(options[0].totalPrice, 110);
    assert.equal(options[1].coveredCount, 1);
  });

  it("accepts the same active ingredient as a labelled substitute", () => {
    const store = pharmacy("s1", -1.29, 36.82);
    const rows = [
      // No "Panadol" master, but the same active ingredient is stocked.
      row("1", store, "master-gene", "Geneve Paracetamol", "paracetamol", 40),
    ];
    const options = rankPharmacyOptions([PANADOL], rows, ORIGIN);
    assert.equal(options.length, 1);
    assert.equal(options[0].matches[0].kind, "same-generic");
    assert.equal(options[0].exactCount, 0);
    assert.equal(options[0].substituteCount, 1);
    assert.ok(options[0].matches[0].listingName.includes("Geneve Paracetamol"));
  });

  it("prefers the exact product over a substitute at the same pharmacy", () => {
    const store = pharmacy("s2", -1.29, 36.82);
    const rows = [
      row("1", store, "master-pan", "Panadol", "paracetamol", 60),
      row("2", store, "master-gene", "Geneve Paracetamol", "paracetamol", 40),
    ];
    const options = rankPharmacyOptions([PANADOL], rows, ORIGIN);
    assert.equal(options[0].matches.length, 1);
    assert.equal(options[0].matches[0].kind, "exact");
    assert.equal(options[0].totalPrice, 60);
  });

  it("reports missing items instead of hiding them", () => {
    const store = pharmacy("s3", -1.29, 36.82);
    const rows = [row("1", store, "master-met", "Metformin", "metformin", 100)];
    const options = rankPharmacyOptions([METFORMIN, AMLODIPINE], rows, ORIGIN);
    assert.equal(options[0].missing.length, 1);
    assert.equal(options[0].missing[0].medicineName, "Amlodipine");
  });

  it("ignores rows with nothing sellable", () => {
    const store = pharmacy("s4", -1.29, 36.82);
    const empty = { ...row("1", store, "master-met", "Metformin", "metformin", 100), sellable: 0 };
    const options = rankPharmacyOptions([METFORMIN], [empty], ORIGIN);
    assert.equal(options.length, 0);
  });

  it("never counts unmatched (free-text) prescriptions against coverage", () => {
    const store = pharmacy("s5", -1.29, 36.82);
    const rows = [row("1", store, "master-met", "Metformin", "metformin", 100)];
    const freeText: TripItem = {
      prescriptionId: "rx-free",
      medicineName: "Some compound",
      dosage: null,
      masterId: null,
      masterName: null,
      genericName: null,
      strengthDisplay: null,
    };
    const options = rankPharmacyOptions([METFORMIN, freeText], rows, ORIGIN);
    assert.equal(options[0].totalItems, 1);
    assert.equal(options[0].coveragePct, 100);
    assert.equal(options[0].missing.length, 0);
  });
});

describe("One-Trip Planner two-stop plan", () => {
  const near = pharmacy("near", -1.28, 36.81, "Near Pharmacy");
  const mid = pharmacy("mid", -1.35, 36.9, "Mid Pharmacy");
  const far = pharmacy("far", -1.5, 37.0, "Far Pharmacy");

  it("suggests two stops only when no single pharmacy covers everything", () => {
    const rows = [
      row("1", near, "master-met", "Metformin", "metformin", 100),
      row("2", mid, "master-aml", "Amlodipine", "amlodipine", 60),
      row("3", far, "master-met", "Metformin", "metformin", 120),
      row("4", far, "master-aml", "Amlodipine", "amlodipine", 70),
    ];
    const options = rankPharmacyOptions([METFORMIN, AMLODIPINE], rows, ORIGIN);
    // Far covers both → no two-stop advice needed.
    const plan = planTwoStop(options, 2);
    assert.equal(plan, null);
  });

  it("greedily pairs the best pharmacy with the best complement", () => {
    const rows = [
      row("1", near, "master-met", "Metformin", "metformin", 100),
      row("2", mid, "master-aml", "Amlodipine", "amlodipine", 60),
      row("3", mid, "master-pan", "Panadol", "paracetamol", 30),
    ];
    const options = rankPharmacyOptions([METFORMIN, AMLODIPINE, PANADOL], rows, ORIGIN);
    const plan = planTwoStop(options, 3);
    assert.ok(plan);
    assert.equal(plan.stops[0].pharmacy.id, "mid");
    assert.equal(plan.stops[1].pharmacy.id, "near");
    assert.equal(plan.coveredCount, 3);
  });

  it("returns null when the second stop adds nothing", () => {
    const rows = [row("1", near, "master-met", "Metformin", "metformin", 100)];
    const options = rankPharmacyOptions([METFORMIN, AMLODIPINE], rows, ORIGIN);
    const plan = planTwoStop(options, 2);
    assert.equal(plan, null);
  });
});
