"use server";
import type { PrescriptionIntakeChannel, PrescriptionLifecycleStatus } from "@/app/generated/prisma/client";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  getSessionUser,
  requireStaff,
  requireManager,
  writeAuditLog,
  addTimelineEvent,
  AuthError,
} from "@/app/lib/auth";
import { validateCsrfToken } from "@/app/lib/csrf";
import { prisma } from "@/app/lib/db";
import { getTenant } from "@/app/lib/tenant";
import {
  updateRefillStatus,
  updateEnquiryStatus,
  respondToFeedback,
  sendStaffMessage,
  launchCampaign,
  processDueReminders,
} from "@/app/lib/services/crm";
import {
  parseLocalDatetimeInput,
  parseLocalDateInput,
  formatDate,
  now,
} from "@/app/lib/time";
import { emailVerificationBody, sendDelivery } from "@/app/lib/services/delivery";
import type { RefillStatus } from "@/app/generated/prisma/client";
import { createHash, randomBytes } from "crypto";

import { staff, activePharmacyId, type ActionState } from "@/app/lib/admin-action-shared";

type DrugPayload = {
  medicationId?: string | null;
  medicineName?: string;
  rxReference?: string | null;
  dosage?: string | null;
  unitPrice?: number | null;
  quantity?: number | null;
  daysSupply?: number | null;
  refillsRemaining?: number;
  frequency?: string;
  times?: string[];
  /** Parallel to times — Morning / Evening / etc. */
  labels?: string[];
  foodCondition?: "none" | "with_food" | "without_food";
  unitsPerDose?: number;
  /** First dose in entry order when times crossed midnight (HH:mm). */
  cycleAnchorTime?: string | null;
  crossesMidnight?: boolean;
};

function parseDrugsJson(formData: FormData): DrugPayload[] {
  const raw = String(formData.get("drugsJson") || "").trim();
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DrugPayload[]) : [];
  } catch {
    return [];
  }
}

export async function adminCreatePrescriptionAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await staff("prescriptions.dispense");
  const customerId = String(formData.get("customerId") || "");
  if (!customerId) return { error: "Customer is required." };

  const id = String(formData.get("id") || "");
  const drugs = parseDrugsJson(formData);

  // Shared course-level fields including 9-channel intake, prescriber verification, and clinical clarity.
  const shared = {
    prescriber: String(formData.get("prescriber") || "").trim() || null,
    intakeChannel: (formData.get("intakeChannel") as PrescriptionIntakeChannel) || "in_person_consultation",
    lifecycleStatus: (formData.get("lifecycleStatus") as PrescriptionLifecycleStatus) || "received",
    prescriberLicense: String(formData.get("prescriberLicense") || "").trim() || null,
    prescriberPhone: String(formData.get("prescriberPhone") || "").trim() || null,
    prescriberEmail: String(formData.get("prescriberEmail") || "").trim() || null,
    prescriberFacility: String(formData.get("prescriberFacility") || "").trim() || null,
    prescriberVerified: formData.get("prescriberVerified") === "true" || formData.get("prescriberVerified") === "on",
    prescriberVerifiedAt: (formData.get("prescriberVerified") === "true" || formData.get("prescriberVerified") === "on") ? new Date() : null,
    patientVerified: formData.get("patientVerified") === "true" || formData.get("patientVerified") === "on",
    patientVerifiedAt: (formData.get("patientVerified") === "true" || formData.get("patientVerified") === "on") ? new Date() : null,
    patientVerificationNotes: String(formData.get("patientVerificationNotes") || "").trim() || null,
    isUnclear: formData.get("isUnclear") === "true" || formData.get("isUnclear") === "on",
    unclearReason: String(formData.get("unclearReason") || "").trim() || null,
    attachmentUrls: formData.get("attachmentUrls")
      ? String(formData.get("attachmentUrls"))
          .split(/[\n,]+/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [],
    status: (String(formData.get("status") || "active") as
      | "active"
      | "on_hold"
      | "expired"
      | "discontinued"),
    startDate: formData.get("startDate")
      ? parseLocalDateInput(String(formData.get("startDate")))
      : null,
    endDate: formData.get("endDate")
      ? parseLocalDateInput(String(formData.get("endDate")))
      : null,
    nextRefillDue: formData.get("nextRefillDue")
      ? parseLocalDateInput(String(formData.get("nextRefillDue")))
      : null,
    notes: String(formData.get("notes") || "") || null,
  };

  const {
    applyStructuredSchedule,
    resolveStructuredSchedule,
    generateScheduleForPrescription,
  } = await import("@/app/lib/services/medication-schedule");

  async function verifyMedication(medicationId: string | null | undefined) {
    if (!medicationId) return null;
    const linkedMed = await prisma.pharmacyInventory.findUnique({
      where: { id: medicationId },
      select: {
        id: true,
        price: true,
        currentStock: true,
        medicationMaster: { select: { name: true } },
      },
    });
    if (!linkedMed) {
      throw new Error("Linked medication not found. Refresh the page and try again.");
    }
    return linkedMed;
  }

  /**
   * Ensure linked catalogue quantities never exceed on-hand stock for this fill.
   * Aggregates demand when the same medication appears on multiple drug rows.
   */
  async function assertQuantitiesWithinStock(drugList: DrugPayload[]) {
    const demand = new Map<
      string,
      { need: number; nameHint: string }
    >();
    for (const drug of drugList) {
      const medicationId = drug.medicationId || null;
      if (!medicationId) continue;
      const qty =
        drug.quantity && drug.quantity > 0 ? Math.floor(Number(drug.quantity)) : 0;
      if (qty <= 0) continue;
      const prev = demand.get(medicationId);
      if (prev) {
        prev.need += qty;
        if (!prev.nameHint && drug.medicineName) prev.nameHint = String(drug.medicineName);
      } else {
        demand.set(medicationId, {
          need: qty,
          nameHint: String(drug.medicineName || "").trim(),
        });
      }
    }
    if (demand.size === 0) return;

    const ids = [...demand.keys()];
    const rows = await prisma.pharmacyInventory.findMany({
      where: { id: { in: ids } },
      select: {
        id: true,
        currentStock: true,
        medicationMaster: { select: { name: true } },
      },
    });
    const byId = new Map(rows.map((r) => [r.id, r]));

    for (const [medicationId, { need, nameHint }] of demand) {
      const row = byId.get(medicationId);
      if (!row) {
        throw new Error(
          `Linked medication not found (${nameHint || medicationId}). Refresh and try again.`,
        );
      }
      const name = row.medicationMaster.name || nameHint || "Medication";
      const available = row.currentStock ?? 0;
      if (available <= 0) {
        throw new Error(
          `${name} is out of stock (0 on hand). Receive inventory before creating this prescription.`,
        );
      }
      if (need > available) {
        throw new Error(
          `Insufficient stock for ${name}. Requested ${need} for this fill, but only ${available} available. Lower the quantity or receive stock first.`,
        );
      }
    }
  }

  async function saveOneDrug(
    drug: DrugPayload,
    existingId?: string,
  ): Promise<{ id: string; medicineName: string; medicationId: string | null }> {
    const medicineName = String(drug.medicineName || "").trim();
    if (!medicineName) throw new Error("Medicine name is required for each drug.");

    const medicationId = drug.medicationId || null;
    const linkedMed = await verifyMedication(medicationId);

    // Per-row guard (multi-row aggregate is checked before batch create).
    const qty =
      drug.quantity && drug.quantity > 0 ? Math.floor(Number(drug.quantity)) : 0;
    if (linkedMed && qty > 0) {
      const available = linkedMed.currentStock ?? 0;
      const name = linkedMed.medicationMaster.name || medicineName;
      if (available <= 0) {
        throw new Error(
          `${name} is out of stock (0 on hand). Receive inventory before creating this prescription.`,
        );
      }
      if (qty > available) {
        throw new Error(
          `Insufficient stock for ${name}. Requested ${qty}, available ${available}. Lower the quantity or receive stock first.`,
        );
      }
    }

    const hasStructured =
      Boolean(drug.frequency) || (Array.isArray(drug.times) && drug.times.length > 0);

    const scheduleInput = {
      frequency: drug.frequency || "custom",
      times: drug.times,
      labels: drug.labels,
      foodCondition: drug.foodCondition || ("none" as const),
      unitsPerDose: drug.unitsPerDose ?? 1,
    };

    const resolved = hasStructured ? resolveStructuredSchedule(scheduleInput) : null;

    const data = {
      customerId,
      medicationId,
      medicineName,
      rxReference: drug.rxReference || null,
      dosage: drug.dosage || null,
      schedule: resolved?.scheduleText ?? null,
      quantity: qty > 0 ? qty : null,
      daysSupply: drug.daysSupply && drug.daysSupply > 0 ? drug.daysSupply : null,
      refillsRemaining: drug.refillsRemaining ?? 0,
      unitPrice: drug.unitPrice != null ? drug.unitPrice : null,
      ...shared,
    };

    if (existingId) {
      await prisma.prescription.update({ where: { id: existingId }, data });
      if (resolved) {
        await applyStructuredSchedule(existingId, scheduleInput);
      } else {
        try {
          await generateScheduleForPrescription(existingId);
        } catch (err) {
          console.warn("[adminCreatePrescription] schedule generation failed:", err);
        }
      }
      return { id: existingId, medicineName, medicationId };
    }

    const rx = await prisma.prescription.create({ data });
    if (resolved) {
      await applyStructuredSchedule(rx.id, scheduleInput);
    } else {
      try {
        await generateScheduleForPrescription(rx.id);
      } catch (err) {
        console.warn("[adminCreatePrescription] schedule generation failed:", err);
      }
    }
    return { id: rx.id, medicineName, medicationId };
  }

  // ── Edit path (single prescription) ──────────────────────────
  if (id) {
    const drug = drugs[0] || {
      medicineName: String(formData.get("medicineName") || "").trim(),
      medicationId: String(formData.get("medicationId") || "") || null,
      rxReference: String(formData.get("rxReference") || "") || null,
      dosage: String(formData.get("dosage") || "") || null,
      schedule: String(formData.get("schedule") || "") || null,
      quantity: Number(formData.get("quantity") || 0) || null,
      daysSupply: Number(formData.get("daysSupply") || 0) || null,
      refillsRemaining: Number(formData.get("refillsRemaining") || 0),
      unitPrice: formData.get("unitPrice") ? Number(formData.get("unitPrice")) : null,
    };

    try {
      await assertQuantitiesWithinStock([drug]);
      const saved = await saveOneDrug(drug, id);
      await writeAuditLog(user.id, "prescription_updated", "prescription", id, {
        customerId,
        medicationId: saved.medicationId,
      });
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Could not update prescription." };
    }

    revalidatePath("/admin/prescriptions");
    revalidatePath(`/admin/prescriptions/${id}`);
    revalidatePath(`/admin/customers/${customerId}`);
    return { success: "Prescription updated." };
  }

  // ── Create path (one or many drugs) ──────────────────────────
  const toCreate =
    drugs.length > 0
      ? drugs
      : [
          {
            medicineName: String(formData.get("medicineName") || "").trim(),
            medicationId: String(formData.get("medicationId") || "") || null,
            rxReference: String(formData.get("rxReference") || "") || null,
            dosage: String(formData.get("dosage") || "") || null,
            quantity: Number(formData.get("quantity") || 0) || null,
            daysSupply: Number(formData.get("daysSupply") || 0) || null,
            refillsRemaining: Number(formData.get("refillsRemaining") || 0),
            unitPrice: formData.get("unitPrice") ? Number(formData.get("unitPrice")) : null,
            frequency: undefined,
            times: undefined,
          } satisfies DrugPayload,
        ];

  if (!toCreate.some((d) => String(d.medicineName || "").trim())) {
    return { error: "At least one medication with a name is required." };
  }

  const created: Array<{ id: string; medicineName: string; medicationId: string | null }> = [];
  try {
    // Aggregate stock check first so multi-drug forms can't oversell the same SKU.
    await assertQuantitiesWithinStock(toCreate);

    for (const drug of toCreate) {
      if (!String(drug.medicineName || "").trim()) continue;
      const saved = await saveOneDrug(drug);
      created.push(saved);
      await addTimelineEvent(
        customerId,
        user.id,
        "prescription_created",
        "Prescription added",
        `${saved.medicineName} — ${drug.refillsRemaining ?? 0} refills`,
        { prescriptionId: saved.id, medicationId: saved.medicationId },
        user.id,
      );
      await writeAuditLog(user.id, "prescription_created", "prescription", saved.id, {
        customerId,
        medicationId: saved.medicationId,
      });
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not create prescription." };
  }

  if (created.length === 0) {
    return { error: "At least one medication with a name is required." };
  }

  revalidatePath("/admin/prescriptions");
  revalidatePath(`/admin/customers/${customerId}`);

  // Single drug → detail page; multi → list so the admin sees all new rows.
  if (created.length === 1) {
    redirect(`/admin/prescriptions/${created[0].id}`);
  }
  redirect("/admin/prescriptions");
}

/**
 * Dispatch a prescription — deducts stock from the linked medication.
 *
 * Per the spec: prescriptions must NOT affect inventory at creation time.
 * Only when an admin explicitly clicks "Dispatch" should stock be deducted.
 *
 * Idempotent: if the prescription is already dispatched, returns success
 * without re-decrementing stock. Also skips stock if a linked refill already
 * deducted inventory for this prescription fill.
 *
 * Returns ActionState so insufficient-stock and other failures surface inline
 * instead of crashing into the admin error boundary.
 */
export async function adminDispatchPrescriptionAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await staff("prescriptions.dispense");
    const id = String(formData.get("id") || "");
    if (!id) return { error: "Prescription id required." };

    // ── Commerce ledger path (audit §5, §41.A) ──
    // Dispatch now creates: PrescriptionFill + Order + OrderItem (with price
    // + cost snapshots) + stock movement (prescription_fill) + CommerceEvent.
    // The legacy `dispatchedAt` on Prescription is still updated for back-compat
    // with the existing prescription detail page.
    const rx = await prisma.prescription.findUnique({
      where: { id },
      include: {
        medication: { include: { medicationMaster: { select: { name: true } } } },
        customer: { select: { id: true, fullName: true } },
      },
    });
    if (!rx) return { error: "Prescription not found." };

    // Idempotent — already dispatched (legacy field on Prescription).
    if (rx.dispatchedAt) {
      revalidatePath(`/admin/prescriptions/${id}`);
      return { success: "Already dispatched." };
    }

    const { createPrescriptionFill } = await import("@/app/lib/services/commerce/prescription-fills");
    const { applyStockChange, notifyStockThreshold, InsufficientStockError } = await import("@/app/lib/services/stock");

    // Pre-check stock so we can return a friendly message without rolling back.
    const qty = rx.quantity ?? 1;
    if (rx.medicationId && rx.medication && (rx.medication.currentStock ?? 0) < qty) {
      const name = rx.medication.medicationMaster?.name || rx.medicineName;
      return {
        error: `Insufficient stock for ${name}. Available: ${rx.medication.currentStock ?? 0}, required: ${qty}. Receive stock or lower the prescription quantity before dispatching.`,
      };
    }

    const markPaid = String(formData.get("markPaid") || "cash") !== "none";
    const paymentMethod = String(formData.get("markPaid") || "cash") as "cash" | "daraja" | "card" | "other";

    try {
      const result = await prisma.$transaction(async (tx) => {
        return createPrescriptionFill(tx, {
          prescriptionId: id,
          actorId: user.id,
          manualUnitPrice: rx.unitPrice != null ? Number(rx.unitPrice) : null,
          markDispatched: true,
          markPaid,
          paymentMethod,
          notes: `Dispatched by ${user.email}`,
        });
      });

      // Stock threshold notification (best-effort, outside tx).
      try {
        if (rx.medicationId) {
          const inv = await prisma.pharmacyInventory.findUnique({
            where: { id: rx.medicationId },
            select: { currentStock: true, lowStockThreshold: true, medicationMaster: { select: { name: true } } },
          });
          if (inv) {
            await notifyStockThreshold({
              inventoryId: rx.medicationId,
              previousStock: inv.currentStock + qty,
              newStock: inv.currentStock,
              quantityDelta: -qty,
              lotIds: [],
              lotDetails: [],
              movementIds: [],
              crossedLowStock: inv.currentStock <= inv.lowStockThreshold,
              isOutOfStock: inv.currentStock <= 0,
              medicationName: inv.medicationMaster.name,
              lowStockThreshold: inv.lowStockThreshold,
            });
          }
        }
      } catch (e) {
        console.error("[adminDispatchPrescription] notifyStockThreshold failed:", e);
      }

      await addTimelineEvent(
        rx.customerId,
        user.id,
        "prescription_dispatched",
        "Prescription dispatched",
        `${rx.medicineName} — ${qty} units (Fill #${result.fillId.slice(0, 8)})`,
        { prescriptionId: id, fillId: result.fillId, orderId: result.orderId, medicationId: rx.medicationId, quantity: qty },
        user.id,
      );
      await writeAuditLog(user.id, "prescription_dispatched", "prescription", id, {
        medicationId: rx.medicationId,
        quantity: qty,
        orderId: result.orderId,
        fillId: result.fillId,
      });

      revalidatePath(`/admin/prescriptions/${id}`);
      revalidatePath(`/admin/customers/${rx.customerId}`);
      revalidatePath("/admin/medications");
      revalidatePath("/admin/inventory");
      revalidatePath("/admin/orders");

      const paymentNote = markPaid ? ` Payment recorded (${paymentMethod}).` : " Payment pending.";
      return {
        success: `Dispatched ${rx.medicineName} (${qty} units). Fill #${result.fillId.slice(0, 8)} → Order #${result.orderId.slice(0, 8)}.${paymentNote}`,
        orderId: result.orderId,
      };
    } catch (e) {
      if (e instanceof InsufficientStockError || (e instanceof Error && e.name === "InsufficientStockError")) {
        const stockErr = e as InstanceType<typeof InsufficientStockError> & {
          medicationName?: string;
          available?: number;
          required?: number;
        };
        const name = stockErr.medicationName || rx.medicineName;
        const available = stockErr.available ?? rx.medication?.currentStock ?? 0;
        const required = stockErr.required ?? qty;
        return {
          error: `Insufficient stock for ${name}. Available: ${available}, required: ${required}. Receive stock or lower the prescription quantity before dispatching.`,
        };
      }
      throw e;
    }
  } catch (e) {
    if (e instanceof AuthError) return { error: e.message };
    console.error("[adminDispatchPrescription]", e);
    return {
      error: e instanceof Error ? e.message : "Failed to dispatch prescription.",
    };
  }
}

// ── Legacy dispatch path retained for reference / fallback ────────────────
// (No longer called; adminDispatchPrescriptionAction above now routes through
// createPrescriptionFill which produces a full commercial transaction.)

export async function adminDeletePrescriptionAction(formData: FormData) {
  const user = await staff("prescriptions.dispense");
  const id = String(formData.get("id") || "");
  if (!id) redirect("/admin/prescriptions");

  const existing = await prisma.prescription.findUnique({
    where: { id },
    select: { id: true, customerId: true },
  });
  if (!existing) {
    // Already gone — don't 404 the detail page; land on the list.
    revalidatePath("/admin/prescriptions");
    redirect("/admin/prescriptions");
  }

  await prisma.prescription.delete({ where: { id } });
  await writeAuditLog(user.id, "prescription_deleted", "prescription", id);
  revalidatePath("/admin/prescriptions");
  revalidatePath(`/admin/customers/${existing.customerId}`);
  // Critical: leave the detail URL so Next doesn't re-render a deleted row → 404.
  redirect("/admin/prescriptions");
}

/**
 * Verify patient & prescriber information.
 */
export async function adminVerifyPrescriptionAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await staff("prescriptions.dispense");
    const prescriptionId = String(formData.get("prescriptionId") || "");
    if (!prescriptionId) return { error: "Prescription ID is required." };

    const {
      verifyPrescriptionPatientInfo,
      verifyPrescriptionPrescriberInfo,
    } = await import("@/app/lib/services/prescription-lifecycle");

    const patientVerified = formData.get("patientVerified") === "true" || formData.get("patientVerified") === "on";
    const patientNotes = String(formData.get("patientNotes") || "").trim();

    const prescriberVerified = formData.get("prescriberVerified") === "true" || formData.get("prescriberVerified") === "on";
    const prescriber = String(formData.get("prescriber") || "").trim();
    const prescriberLicense = String(formData.get("prescriberLicense") || "").trim();
    const prescriberPhone = String(formData.get("prescriberPhone") || "").trim();
    const prescriberEmail = String(formData.get("prescriberEmail") || "").trim();
    const prescriberFacility = String(formData.get("prescriberFacility") || "").trim();

    await verifyPrescriptionPatientInfo({
      prescriptionId,
      staffId: user.id,
      verified: patientVerified,
      notes: patientNotes,
    });

    await verifyPrescriptionPrescriberInfo({
      prescriptionId,
      staffId: user.id,
      prescriber: prescriber || undefined,
      prescriberLicense: prescriberLicense || undefined,
      prescriberPhone: prescriberPhone || undefined,
      prescriberEmail: prescriberEmail || undefined,
      prescriberFacility: prescriberFacility || undefined,
      verified: prescriberVerified,
    });

    await writeAuditLog(user.id, "prescription_verified", "prescription", prescriptionId, {
      patientVerified,
      prescriberVerified,
    });

    revalidatePath(`/admin/prescriptions/${prescriptionId}`);
    revalidatePath("/admin/prescriptions");
    return { success: "Patient & prescriber verification updated." };
  } catch (e) {
    if (e instanceof AuthError) return { error: e.message };
    console.error("[adminVerifyPrescriptionAction]", e);
    return { error: e instanceof Error ? e.message : "Failed to verify prescription." };
  }
}

/**
 * Flag an unclear prescription and request prescriber clarification.
 */
export async function adminFlagUnclearPrescriptionAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await staff("prescriptions.dispense");
    const prescriptionId = String(formData.get("prescriptionId") || "");
    const unclearReason = String(formData.get("unclearReason") || "").trim();
    const notes = String(formData.get("notes") || "").trim();
    const placeOnHold = formData.get("placeOnHold") === "true" || formData.get("placeOnHold") === "on";

    if (!prescriptionId) return { error: "Prescription ID is required." };
    if (!unclearReason) return { error: "Reason for flagging is required." };

    const { flagPrescriptionAsUnclear } = await import("@/app/lib/services/prescription-lifecycle");

    await flagPrescriptionAsUnclear({
      prescriptionId,
      staffId: user.id,
      unclearReason,
      notes,
      placeOnHold,
    });

    await writeAuditLog(user.id, "prescription_flagged_unclear", "prescription", prescriptionId, {
      unclearReason,
      placeOnHold,
    });

    revalidatePath(`/admin/prescriptions/${prescriptionId}`);
    revalidatePath("/admin/prescriptions");
    return { success: "Prescription flagged for prescriber clarification." };
  } catch (e) {
    if (e instanceof AuthError) return { error: e.message };
    console.error("[adminFlagUnclearPrescriptionAction]", e);
    return { error: e instanceof Error ? e.message : "Failed to flag prescription." };
  }
}

/**
 * Log prescriber clarification communication attempt or resolution.
 */
export async function adminLogClarificationAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await staff("prescriptions.dispense");
    const prescriptionId = String(formData.get("prescriptionId") || "");
    const contactMethod = String(formData.get("contactMethod") || "phone").trim();
    const contactedTo = String(formData.get("contactedTo") || "").trim();
    const inquiryDetails = String(formData.get("inquiryDetails") || "").trim();
    const doctorResponse = String(formData.get("doctorResponse") || "").trim();
    const resolved = formData.get("resolved") === "true" || formData.get("resolved") === "on";

    if (!prescriptionId) return { error: "Prescription ID is required." };
    if (!contactedTo) return { error: "Prescriber contact / name is required." };
    if (!inquiryDetails) return { error: "Inquiry / clarification details required." };

    const { logPrescriberClarificationAttempt } = await import("@/app/lib/services/prescription-lifecycle");

    await logPrescriberClarificationAttempt({
      prescriptionId,
      staffId: user.id,
      contactMethod,
      contactedTo,
      inquiryDetails,
      doctorResponse,
      resolved,
    });

    await writeAuditLog(user.id, "prescriber_clarification_logged", "prescription", prescriptionId, {
      contactMethod,
      resolved,
    });

    revalidatePath(`/admin/prescriptions/${prescriptionId}`);
    revalidatePath("/admin/prescriptions");
    return { success: resolved ? "Prescriber clarification resolved successfully." : "Prescriber contact log recorded." };
  } catch (e) {
    if (e instanceof AuthError) return { error: e.message };
    console.error("[adminLogClarificationAction]", e);
    return { error: e instanceof Error ? e.message : "Failed to log clarification." };
  }
}

/**
 * Pharmacist Professional Review: Approve, Reject, or Hold.
 */
export async function adminReviewPrescriptionAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await staff("prescriptions.dispense");
    const prescriptionId = String(formData.get("prescriptionId") || "");
    const decision = String(formData.get("decision") || "approved") as "approved" | "rejected" | "on_hold";
    const notes = String(formData.get("notes") || "").trim();
    const rejectionReason = String(formData.get("rejectionReason") || "").trim();
    const holdReason = String(formData.get("holdReason") || "").trim();

    if (!prescriptionId) return { error: "Prescription ID is required." };
    if (decision === "rejected" && !rejectionReason) {
      return { error: "Clinical rejection reason is required." };
    }
    if (decision === "on_hold" && !holdReason) {
      return { error: "Reason for placing prescription on hold is required." };
    }

    const { recordPrescriptionReviewDecision } = await import("@/app/lib/services/prescription-lifecycle");

    const updated = await recordPrescriptionReviewDecision({
      prescriptionId,
      staffId: user.id,
      decision,
      notes,
      rejectionReason,
      holdReason,
    });

    await writeAuditLog(user.id, "prescription_reviewed", "prescription", prescriptionId, {
      decision,
      rejectionReason,
      holdReason,
    });

    await addTimelineEvent(
      updated.customerId,
      user.id,
      `prescription_${decision}`,
      `Prescription ${decision === "approved" ? "Approved" : decision === "rejected" ? "Rejected" : "Placed On Hold"}`,
      `${updated.medicineName}: ${decision === "approved" ? (notes || "Verified by pharmacist") : (decision === "rejected" ? rejectionReason : holdReason)}`,
      { prescriptionId, decision },
      user.id,
    );

    revalidatePath(`/admin/prescriptions/${prescriptionId}`);
    revalidatePath("/admin/prescriptions");
    revalidatePath(`/admin/customers/${updated.customerId}`);

    return {
      success: `Prescription ${decision === "approved" ? "approved for dispensing" : decision === "rejected" ? "rejected" : "placed on hold"}.`,
    };
  } catch (e) {
    if (e instanceof AuthError) return { error: e.message };
    console.error("[adminReviewPrescriptionAction]", e);
    return { error: e instanceof Error ? e.message : "Failed to record review decision." };
  }
}

/**
 * Transition prescription along lifecycle progression.
 */
export async function adminUpdatePrescriptionLifecycleStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await staff("prescriptions.dispense");
    const prescriptionId = String(formData.get("prescriptionId") || "");
    const newStatus = String(formData.get("newStatus") || "") as PrescriptionLifecycleStatus;
    const notes = String(formData.get("notes") || "").trim();

    if (!prescriptionId) return { error: "Prescription ID is required." };
    if (!newStatus) return { error: "Target status is required." };

    const { transitionPrescriptionLifecycleStatus } = await import("@/app/lib/services/prescription-lifecycle");

    await transitionPrescriptionLifecycleStatus({
      prescriptionId,
      staffId: user.id,
      newStatus,
      notes,
    });

    await writeAuditLog(user.id, "prescription_status_transitioned", "prescription", prescriptionId, {
      newStatus,
    });

    revalidatePath(`/admin/prescriptions/${prescriptionId}`);
    revalidatePath("/admin/prescriptions");
    return { success: `Prescription lifecycle updated to ${newStatus}.` };
  } catch (e) {
    if (e instanceof AuthError) return { error: e.message };
    console.error("[adminUpdatePrescriptionLifecycleStatusAction]", e);
    return { error: e instanceof Error ? e.message : "Failed to update lifecycle status." };
  }
}

/**
 * Convert prescription items into a commercial dispensing order (ready for POS / counter payment / pickup).
 */
export async function adminConvertToDispensingOrderAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await staff("prescriptions.dispense");
    const prescriptionId = String(formData.get("prescriptionId") || "");
    const markPaid = formData.get("markPaid") === "true" || formData.get("markPaid") === "on";
    const paymentMethod = (String(formData.get("paymentMethod") || "cash") as "cash" | "daraja" | "card" | "other");
    const markDispatched = formData.get("markDispatched") === "true" || formData.get("markDispatched") === "on";
    const notes = String(formData.get("notes") || "").trim();

    if (!prescriptionId) return { error: "Prescription ID is required." };

    const { convertPrescriptionToCommercialDispensingOrder } = await import("@/app/lib/services/prescription-lifecycle");

    const result = await convertPrescriptionToCommercialDispensingOrder({
      prescriptionId,
      staffId: user.id,
      markPaid,
      paymentMethod,
      markDispatched,
      notes,
    });

    await writeAuditLog(user.id, "prescription_converted_to_order", "prescription", prescriptionId, {
      orderId: result.orderId,
      fillId: result.fillId,
    });

    revalidatePath(`/admin/prescriptions/${prescriptionId}`);
    revalidatePath("/admin/prescriptions");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${result.orderId}`);

    return {
      success: `Prescription converted into Dispensing Order #${result.orderId.slice(0, 8)}.`,
      orderId: result.orderId,
    };
  } catch (e) {
    if (e instanceof AuthError) return { error: e.message };
    console.error("[adminConvertToDispensingOrderAction]", e);
    return { error: e instanceof Error ? e.message : "Failed to convert prescription into dispensing order." };
  }
}

// ── Medications (drug catalog — split into MedicationMaster + PharmacyInventory per Phase 0) ──

/**
 * Create or update a medication. Per Phase 0 split:
 *   - clinical fields → MedicationMaster (create or update)
 *   - commercial fields → PharmacyInventory (create or update, linked to master)
 *   - relational fields (active ingredients, clinical tags, interactions) → join tables
 *
 * Per Phase 4: runs the shared validation service before save. If `fail` checks exist,
 * returns errors without saving. If only `flag` checks exist and `confirmed !== "true"`,
 * returns `needsConfirmation` so the client can show a review modal (Decision D22).
 *
 * Per Phase 5: computes enrichmentScore + enrichmentStatus on every save (Decision D14).
 */
