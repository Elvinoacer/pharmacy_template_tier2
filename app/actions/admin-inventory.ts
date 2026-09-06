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

export async function adminReceiveStockAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await staff("inventory.adjust");
  const inventoryId = String(formData.get("inventoryId") || "");
  const quantity = Math.max(0, Number(formData.get("quantity") || 0));
  const batchNumber = String(formData.get("batchNumber") || "").trim() || undefined;
  const expiryRaw = String(formData.get("expiryDate") || "").trim();
  const notes = String(formData.get("notes") || "").trim() || null;
  const purchasePriceRaw = String(formData.get("purchasePrice") || "").trim();

  if (!inventoryId) return { error: "Inventory id required." };
  if (quantity < 1) return { error: "Quantity must be at least 1." };
  if (batchNumber && !expiryRaw) return { error: "Expiry date is required when a batch number is set." };

  const expiryDate = expiryRaw ? parseLocalDateInput(expiryRaw) : undefined;
  if (expiryDate && Number.isNaN(expiryDate.getTime())) {
    return { error: "Invalid expiry date." };
  }

  const { applyStockChange, notifyStockThreshold } = await import("@/app/lib/services/stock");

  const result = await prisma.$transaction(async (tx) => {
    if (purchasePriceRaw !== "" && !Number.isNaN(Number(purchasePriceRaw))) {
      await tx.pharmacyInventory.update({
        where: { id: inventoryId },
        data: { purchasePrice: Number(purchasePriceRaw) },
      });
    }
    return applyStockChange(tx, {
      inventoryId,
      quantityDelta: quantity,
      reason: "receive",
      notes: notes ?? `Goods received × ${quantity}`,
      relatedType: "manual",
      actorId: user.id,
      batchNumber,
      expiryDate,
    });
  });

  await notifyStockThreshold(result);
  await writeAuditLog(user.id, "stock_received", "pharmacy_inventory", inventoryId, {
    quantity,
    batchNumber,
    balanceAfter: result.newStock,
  });
  revalidatePath("/admin/medications");
  revalidatePath(`/admin/medications/${inventoryId}`);
  revalidatePath("/admin/inventory");
  return {
    success: `Received ${quantity} unit(s). Stock is now ${result.newStock}.`,
  };
}

/** Adjust stock (stocktake / correction / write-off). Signed quantity or absolute set. */
export async function adminAdjustStockAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await staff("inventory.adjust");
  const inventoryId = String(formData.get("inventoryId") || "");
  const mode = String(formData.get("mode") || "delta"); // delta | absolute
  const quantityRaw = Number(formData.get("quantity") || 0);
  const notes = String(formData.get("notes") || "").trim();
  const reason = (String(formData.get("reason") || "adjust") as "adjust" | "write_off" | "return");

  if (!inventoryId) return { error: "Inventory id required." };
  if (!notes) return { error: "A reason/note is required for stock adjustments (audit)." };

  const {
    applyStockChange,
    setAbsoluteStock,
    notifyStockThreshold,
    InsufficientStockError,
  } = await import("@/app/lib/services/stock");

  try {
    const result = await prisma.$transaction(async (tx) => {
      if (mode === "absolute") {
        if (quantityRaw < 0) throw new Error("Absolute stock cannot be negative.");
        return setAbsoluteStock(tx, {
          inventoryId,
          newStock: Math.floor(quantityRaw),
          reason: "adjust",
          notes,
          relatedType: "manual",
          actorId: user.id,
        });
      }
      const delta = Math.trunc(quantityRaw);
      if (delta === 0) throw new Error("Adjustment quantity cannot be zero.");
      return applyStockChange(tx, {
        inventoryId,
        quantityDelta: delta,
        reason: delta < 0 && reason === "write_off" ? "write_off" : delta > 0 && reason === "return" ? "return" : "adjust",
        notes,
        relatedType: "manual",
        actorId: user.id,
        skipLots: delta > 0, // positive adjust without lot unless receive flow used
      });
    });

    await notifyStockThreshold(result);
    await writeAuditLog(user.id, "stock_adjusted", "pharmacy_inventory", inventoryId, {
      mode,
      quantity: quantityRaw,
      balanceAfter: result.newStock,
      notes,
    });
    revalidatePath("/admin/medications");
    revalidatePath(`/admin/medications/${inventoryId}`);
    revalidatePath("/admin/inventory");
    return {
      success: `Stock updated. Balance is now ${result.newStock} (Δ ${result.quantityDelta}).`,
    };
  } catch (e) {
    if (e instanceof InsufficientStockError) {
      return {
        error: `Cannot adjust: only ${e.available} available (tried to remove ${e.required}).`,
      };
    }
    return { error: e instanceof Error ? e.message : "Adjustment failed." };
  }
}

/** Deactivate an empty or expired lot (does not change aggregate stock — use adjust for that). */
export async function adminDeactivateLotAction(formData: FormData) {
  const user = await staff("inventory.adjust");
  const lotId = String(formData.get("lotId") || "");
  const inventoryId = String(formData.get("inventoryId") || "");
  if (!lotId) return;
  await prisma.inventoryLot.update({
    where: { id: lotId },
    data: { active: false },
  });
  await writeAuditLog(user.id, "lot_deactivated", "inventory_lot", lotId, { inventoryId });
  revalidatePath(`/admin/medications/${inventoryId}`);
  revalidatePath("/admin/inventory");
}

/** Write off remaining quantity on an expired lot (deducts aggregate + zeroes lot). */
export async function adminWriteOffLotAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await staff("inventory.adjust");
  const lotId = String(formData.get("lotId") || "");
  const inventoryId = String(formData.get("inventoryId") || "");
  const notes = String(formData.get("notes") || "").trim() || "Expired lot write-off";
  if (!lotId || !inventoryId) return { error: "Lot and inventory required." };

  const lot = await prisma.inventoryLot.findUnique({ where: { id: lotId } });
  if (!lot || lot.pharmacyInventoryId !== inventoryId) return { error: "Lot not found." };
  if (lot.quantity <= 0) {
    await prisma.inventoryLot.update({ where: { id: lotId }, data: { active: false } });
    return { success: "Lot already empty — deactivated." };
  }

  const { applyStockChange, notifyStockThreshold, InsufficientStockError } = await import(
    "@/app/lib/services/stock"
  );

  try {
    const result = await prisma.$transaction(async (tx) => {
      const r = await applyStockChange(tx, {
        inventoryId,
        quantityDelta: -lot.quantity,
        reason: "write_off",
        notes: `${notes} (batch ${lot.batchNumber})`,
        relatedType: "inventory_lot",
        relatedId: lotId,
        actorId: user.id,
        skipLots: true, // we zero this lot explicitly
      });
      await tx.inventoryLot.update({
        where: { id: lotId },
        data: { quantity: 0, active: false },
      });
      return r;
    });
    await notifyStockThreshold(result);
    await writeAuditLog(user.id, "lot_written_off", "inventory_lot", lotId, {
      quantity: lot.quantity,
      inventoryId,
    });
    revalidatePath(`/admin/medications/${inventoryId}`);
    revalidatePath("/admin/inventory");
    return { success: `Wrote off ${lot.quantity} unit(s) from batch ${lot.batchNumber}.` };
  } catch (e) {
    if (e instanceof InsufficientStockError) {
      return { error: e.message };
    }
    return { error: "Write-off failed." };
  }
}

// ════════════════════════════════════════════════════════════════
// ── Enhanced Medication Refills Server Actions ──────────────────
// ════════════════════════════════════════════════════════════════

