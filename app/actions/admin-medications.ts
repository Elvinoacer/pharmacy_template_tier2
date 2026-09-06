"use server";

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

export async function adminCreateMedicationAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await staff("inventory.write");
  const { parseMedicationFormData } = await import("@/app/lib/services/medication-form-data");
  const { validateMedication, computeEnrichmentScore } = await import(
    "@/app/lib/services/medication-validation"
  );

  const parsed = parseMedicationFormData(formData);
  const inventoryId = String(formData.get("inventoryId") || "") || undefined;
  const masterId = String(formData.get("masterId") || "") || undefined;
  const confirmed = String(formData.get("confirmed") || "") === "true";

  if (!parsed.master.name) return { error: "Medication name is required." };
  if (!parsed.master.genericName) return { error: "Generic name is required (Phase 4 rule)." };
  if (!parsed.master.dosageFormId) return { error: "Dosage form is required (Phase 4 rule)." };

  // Run the shared validation service.
  const validation = await validateMedication(
    {
      id: masterId,
      name: parsed.master.name,
      genericName: parsed.master.genericName,
      brandName: parsed.master.brandName,
      strengthValue: parsed.master.strengthValue,
      strengthUnit: parsed.master.strengthUnit,
      strengthDisplay: parsed.master.strengthDisplay,
      dosageFormId: parsed.master.dosageFormId,
      routeId: parsed.master.routeId,
      barcode: parsed.master.barcode,
      controlledDrug: parsed.master.controlledDrug,
      controlledDrugSchedule: parsed.master.controlledDrugSchedule,
      interactionIds: parsed.interactionIds,
    },
    {
      id: inventoryId,
      medicationMasterId: masterId,
      slug: parsed.inventory.slug,
      sku: parsed.inventory.sku,
      price: parsed.inventory.price,
      overTheCounter: parsed.inventory.overTheCounter,
      prescriptionRequired: parsed.inventory.prescriptionRequired,
    },
    { existingMasterId: masterId, existingInventoryId: inventoryId },
  );

  if (validation.counts.fail > 0) {
    return {
      error: `Validation failed: ${validation.checks
        .filter((c) => c.severity === "fail")
        .map((c) => c.message)
        .join(" ")}`,
      validation: validation as unknown as Record<string, unknown>,
    };
  }

  if (validation.hasIssues && !confirmed) {
    return {
      needsConfirmation: true,
      validation: validation as unknown as Record<string, unknown>,
      success: undefined,
    };
  }

  // Compute enrichment (Phase 5).
  const enrichment = computeEnrichmentScore({
    genericName: parsed.master.genericName,
    activeIngredients: parsed.activeIngredientIds,
    strengthDisplay: parsed.master.strengthDisplay,
    strengthValue: parsed.master.strengthValue,
    dosageFormId: parsed.master.dosageFormId,
    routeId: parsed.master.routeId,
    indications: parsed.master.indications,
    sideEffects: parsed.master.sideEffects,
    contraindications: parsed.master.contraindications,
    manufacturerId: parsed.master.manufacturerId,
    pregnancyCategoryId: parsed.master.pregnancyCategoryId,
    barcode: parsed.master.barcode,
    imageUrl: parsed.master.imageUrl,
  });

  const masterData = {
    name: parsed.master.name,
    slug: parsed.master.slug,
    genericName: parsed.master.genericName,
    brandName: parsed.master.brandName,
    strengthValue: parsed.master.strengthValue,
    strengthUnit: parsed.master.strengthUnit,
    strengthDisplay: parsed.master.strengthDisplay,
    packSize: parsed.master.packSize,
    dosageFormId: parsed.master.dosageFormId,
    routeId: parsed.master.routeId,
    pregnancyCategoryId: parsed.master.pregnancyCategoryId,
    manufacturerId: parsed.master.manufacturerId,
    countryOfOrigin: parsed.master.countryOfOrigin,
    barcode: parsed.master.barcode,
    category: parsed.master.category,
    description: parsed.master.description,
    indications: parsed.master.indications,
    dosage: parsed.master.dosage,
    sideEffects: parsed.master.sideEffects,
    contraindications: parsed.master.contraindications,
    storage: parsed.master.storage,
    clinicalNotes: parsed.master.clinicalNotes,
    imageUrl: parsed.master.imageUrl,
    imageUrls: parsed.master.imageUrls,
    alternativeIds: parsed.master.alternativeIds,
    controlledDrug: parsed.master.controlledDrug,
    controlledDrugSchedule: parsed.master.controlledDrugSchedule,
    pediatricUse: parsed.master.pediatricUse,
    requiresRefrigeration: parsed.master.requiresRefrigeration,
    enrichmentStatus: enrichment.status,
    enrichmentScore: enrichment.score,
    enrichedAt: enrichment.status === "complete" ? new Date() : null,
    acquisitionMethod: parsed.master.acquisitionMethod,
  };

  const inventoryData = {
    slug: parsed.inventory.slug,
    sku: parsed.inventory.sku,
    price: parsed.inventory.price,
    purchasePrice: parsed.inventory.purchasePrice,
    currentStock: parsed.inventory.currentStock,
    lowStockThreshold: parsed.inventory.lowStockThreshold,
    supplier: parsed.inventory.supplier,
    shelfLocation: parsed.inventory.shelfLocation,
    promotions: parsed.inventory.promotions,
    overTheCounter: parsed.inventory.overTheCounter,
    prescriptionRequired: parsed.inventory.prescriptionRequired,
    publicListing: parsed.inventory.publicListing,
    active: parsed.inventory.active,
  };

  try {
    if (masterId && inventoryId) {
      // Update both models in a transaction.
      await prisma.$transaction(async (tx) => {
        await tx.medicationMaster.update({ where: { id: masterId }, data: masterData });
        await tx.pharmacyInventory.update({ where: { id: inventoryId }, data: inventoryData });

        // Sync relational fields (replace strategy).
        if (parsed.activeIngredientIds.length > 0) {
          await tx.medicationActiveIngredient.deleteMany({ where: { medicationMasterId: masterId } });
          await tx.medicationActiveIngredient.createMany({
            data: parsed.activeIngredientIds.map((id) => ({
              medicationMasterId: masterId,
              activeIngredientId: id,
            })),
            skipDuplicates: true,
          });
        } else {
          await tx.medicationActiveIngredient.deleteMany({ where: { medicationMasterId: masterId } });
        }

        if (parsed.clinicalTagIds.length > 0) {
          await tx.medicationClinicalTag.deleteMany({ where: { medicationMasterId: masterId } });
          await tx.medicationClinicalTag.createMany({
            data: parsed.clinicalTagIds.map((id) => ({
              medicationMasterId: masterId,
              clinicalTagId: id,
            })),
            skipDuplicates: true,
          });
        } else {
          await tx.medicationClinicalTag.deleteMany({ where: { medicationMasterId: masterId } });
        }
      });
      await writeAuditLog(user.id, "medication_updated", "medication_master", masterId, {
        inventoryId,
        enrichmentScore: enrichment.score,
      });
      revalidatePath("/admin/medications");
      revalidatePath(`/admin/medications/${inventoryId}`);
      revalidatePath("/medicines");
      return {
        success: `Medication updated. Enrichment: ${enrichment.score}% (${enrichment.status}).${
          validation.counts.flag > 0 ? ` ${validation.counts.flag} flag(s) acknowledged.` : ""
        }`,
      };
    }

    // Create: master first, then inventory linked to it.
    const newMaster = await prisma.medicationMaster.create({ data: masterData });

    // Sync relational fields on the new master.
    if (parsed.activeIngredientIds.length > 0) {
      await prisma.medicationActiveIngredient.createMany({
        data: parsed.activeIngredientIds.map((id) => ({
          medicationMasterId: newMaster.id,
          activeIngredientId: id,
        })),
        skipDuplicates: true,
      });
    }
    if (parsed.clinicalTagIds.length > 0) {
      await prisma.medicationClinicalTag.createMany({
        data: parsed.clinicalTagIds.map((id) => ({
          medicationMasterId: newMaster.id,
          clinicalTagId: id,
        })),
        skipDuplicates: true,
      });
    }

    const newInventory = await prisma.pharmacyInventory.create({
      data: { ...inventoryData, medicationMasterId: newMaster.id },
    });

    await writeAuditLog(user.id, "medication_created", "medication_master", newMaster.id, {
      inventoryId: newInventory.id,
      acquisitionMethod: parsed.master.acquisitionMethod,
      enrichmentScore: enrichment.score,
    });
    revalidatePath("/admin/medications");
    revalidatePath("/medicines");
    redirect("/admin/medications");
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    console.error(e);
    return { error: "Could not save medication. The slug, SKU, or barcode may already exist." };
  }
}

export async function adminDeleteMedicationAction(formData: FormData) {
  const user = await staff("inventory.write");
  // inventoryId is what the admin UI passes (it lists PharmacyInventory rows).
  const inventoryId = String(formData.get("id") || "");
  if (!inventoryId) return;
  try {
    // Soft-prefer: if order line items or prescriptions still reference this inventory row,
    // deactivate instead of hard-deleting so history stays intact and the FK doesn't blow up.
    const [linkedOrders, linkedPrescriptions] = await Promise.all([
      prisma.orderItem.count({ where: { medicationId: inventoryId } }),
      prisma.prescription.count({ where: { medicationId: inventoryId } }),
    ]);
    const linked = linkedOrders + linkedPrescriptions;
    if (linked > 0) {
      await prisma.pharmacyInventory.update({
        where: { id: inventoryId },
        data: { active: false, publicListing: false },
      });
      await writeAuditLog(user.id, "medication_deactivated", "pharmacy_inventory", inventoryId, {
        linkedOrders,
        linkedPrescriptions,
      });
    } else {
      // Hard delete: remove inventory + master (master cascades via FK ON DELETE CASCADE).
      const inv = await prisma.pharmacyInventory.findUnique({
        where: { id: inventoryId },
        select: { medicationMasterId: true },
      });
      if (inv) {
        await prisma.pharmacyInventory.delete({ where: { id: inventoryId } });
        // Delete the master too (only this pharmacy stocked it).
        await prisma.medicationMaster.deleteMany({ where: { id: inv.medicationMasterId } }).catch(() => {});
        await writeAuditLog(user.id, "medication_deleted", "pharmacy_inventory", inventoryId);
      }
    }
  } catch (e) {
    console.error("[adminDeleteMedicationAction]", e);
  }
  revalidatePath("/admin/medications");
  revalidatePath("/medicines");
}

// ── Orders / OTC sales ────────────────────────────────────────

