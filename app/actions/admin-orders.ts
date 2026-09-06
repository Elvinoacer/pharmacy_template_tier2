"use server";
import type { PaymentMethod } from "@/app/generated/prisma/client";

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

export async function adminCreateOrderAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await staff("orders.create");
  const customerId = String(formData.get("customerId") || "") || null;
  const medicationId = String(formData.get("medicationId") || "") || null;
  const quantity = Number(formData.get("quantity") || 1);
  const couponCode = String(formData.get("couponCode") || "") || null;
  const notes = String(formData.get("notes") || "") || null;
  const reason = String(formData.get("reason") || "").trim() || null;
  const dispenserNote = String(formData.get("dispenserNote") || "").trim() || null;
  const source = String(formData.get("source") || "counter");

  if (!medicationId || quantity < 1) return { error: "Medication and quantity are required." };

  // Look up the medication (PharmacyInventory row) to get the current price.
  // medicationId now points at PharmacyInventory (per Phase 0 split).
  const med = await prisma.pharmacyInventory.findUnique({
    where: { id: medicationId },
    select: {
      id: true,
      price: true,
      purchasePrice: true,
      currentStock: true,
      overTheCounter: true,
      prescriptionRequired: true,
      medicationMaster: { select: { name: true } },
    },
  });
  if (!med) return { error: "Medication not found." };

  // If a customer email is given instead of an ID, create the customer account on the fly.
  let finalCustomerId = customerId;
  const customerEmail = String(formData.get("customerEmail") || "").trim();
  if (!finalCustomerId && customerEmail) {
    const existingUser = await prisma.user.findUnique({
      where: { email: customerEmail.toLowerCase() },
      include: { profile: true },
    });
    if (existingUser?.profile) {
      finalCustomerId = existingUser.profile.id;
    } else {
      // Create a customer + profile + loyalty + preferences, then email onboarding invite.
      const fullName = String(formData.get("customerName") || customerEmail.split("@")[0] || "Walk-in customer");
      const result = await prisma.$transaction(async (tx) => {
        const u = await tx.user.create({
          data: {
            email: customerEmail.toLowerCase(),
            role: "customer" as const,
            emailVerified: false,
          },
        });
        const p = await tx.customerProfile.create({
          data: {
            userId: u.id,
            fullName,
            phone: String(formData.get("customerPhone") || "") || null,
          },
        });
        await tx.customerPreference.create({ data: { customerId: p.id } });
        const referral = `AE${p.id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
        const loyalty = await tx.loyaltyAccount.create({
          data: {
            customerId: p.id,
            points: 50,
            lifetimePoints: 50,
            referralCode: referral,
            tier: "bronze",
          },
        });
        await tx.loyaltyTransaction.create({
          data: {
            accountId: loyalty.id,
            points: 50,
            type: "bonus",
            description: "Welcome bonus (created at counter)",
            source: "counter",
          },
        });
        return { profileId: p.id, userId: u.id, email: u.email };
      });
      finalCustomerId = result.profileId;

      // Send onboarding / email-verification invite so the new customer can log in.
      try {
        const token = randomBytes(32).toString("hex");
        const tokenHash = createHash("sha256").update(token).digest("hex");
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await prisma.emailVerification.create({
          data: { userId: result.userId, tokenHash, expiresAt },
        });
        await sendDelivery({
          channel: "email",
          purpose: "transactional",
          recipient: { email: result.email },
          subject: "Welcome to Aether Pharmacy — complete your account",
          body:
            `Hi ${fullName},\n\n` +
            `Your account was created at our pharmacy counter. Verify your email and finish setup:\n\n` +
            emailVerificationBody(token) +
            `\n\nAfter verifying, sign in at the portal to manage refills, prescriptions, and loyalty rewards.`,
        });
      } catch (err) {
        console.error("[adminCreateOrder] onboarding email failed:", err);
      }
    }
  }

  // Apply coupon if given — with full validation.
  // The previous code only checked `active` and silently ignored invalid
  // coupons, which created abuse opportunities (expired coupons, over-limit
  // redemptions, coupons that didn't belong to the customer).
  // Now we validate existence, active state, validity window, global
  // redemption cap, and per-customer redemption cap. We also try to match
  // the coupon to the customer's email when the customer isn't selected.
  let discount = 0;
  let couponId: string | null = null;
  if (couponCode) {
    const coupon = await prisma.coupon.findFirst({
      where: { code: couponCode.toUpperCase() },
    });
    if (!coupon) {
      return { error: `Coupon "${couponCode.toUpperCase()}" does not exist.` };
    }
    if (!coupon.active) {
      return { error: `Coupon ${coupon.code} is inactive.` };
    }
    const now = new Date();
    if (coupon.validFrom && coupon.validFrom > now) {
      return { error: `Coupon ${coupon.code} is not valid yet (starts ${formatDate(coupon.validFrom)}).` };
    }
    if (coupon.validUntil && coupon.validUntil < now) {
      return { error: `Coupon ${coupon.code} expired on ${formatDate(coupon.validUntil)}.` };
    }
    if (coupon.maxRedemptions && coupon.redemptions >= coupon.maxRedemptions) {
      return { error: `Coupon ${coupon.code} has reached its redemption limit (${coupon.maxRedemptions}).` };
    }

    // Per-customer limit (default 1). Walk-in customers (no customerId) skip this.
    if (finalCustomerId) {
      const perCustomerLimit = coupon.maxRedemptionsPerCustomer ?? 1;
      const customerRedemptions = await prisma.orderItem.count({
        where: {
          couponId: coupon.id,
          order: { customerId: finalCustomerId },
        },
      });
      if (customerRedemptions >= perCustomerLimit) {
        return {
          error: `Customer has already redeemed ${coupon.code} ${customerRedemptions} time(s). Limit: ${perCustomerLimit}.`,
        };
      }
    } else if (customerEmail) {
      // Walk-in case: try to match against any prior order under this email.
      const perCustomerLimit = coupon.maxRedemptionsPerCustomer ?? 1;
      const customerRedemptions = await prisma.orderItem.count({
        where: {
          couponId: coupon.id,
          order: {
            customer: { user: { email: customerEmail.toLowerCase() } },
          },
        },
      });
      if (customerRedemptions >= perCustomerLimit) {
        return {
          error: `Email ${customerEmail} has already redeemed ${coupon.code}. Limit: ${perCustomerLimit}.`,
        };
      }
    }

    couponId = coupon.id;
    if (coupon.discountType === "percent") {
      discount = Number(med.price) * quantity * (Number(coupon.discountValue) / 100);
    } else if (coupon.discountType === "fixed") {
      discount = Number(coupon.discountValue) * quantity;
    }
    // "points" discount type is handled at loyalty redemption time, not here.
  }

  const medName = med.medicationMaster?.name ?? "this medication";
  const unitPrice = Number(med.price);
  const total = Math.max(0, unitPrice * quantity - discount);
  // Counter sales default to cash paid so revenue analytics count them.
  // Portal/refill orders stay pending until Daraja or explicit mark-paid.
  const paymentMethod = String(formData.get("paymentMethod") || "cash") as "cash" | "daraja" | "card" | "other";
  const markPaid = formData.get("markPaid") !== "off" && paymentMethod === "cash";
  const dosage = String(formData.get("dosage") || "").trim() || null;

  // Rx-required counter sales that auto-dispatch need a dispenser note up front.
  if (med.prescriptionRequired && !dispenserNote && formData.get("autoDispatch") !== "off") {
    // Only hard-require when they intend to dispatch now (auto-dispatch on).
    // Held reservations can add the note at dispatch time.
    const willAutoDispatch =
      formData.get("autoDispatch") !== "off" &&
      (source === "counter" || formData.get("autoDispatch") === "on") &&
      String(formData.get("paymentMethod") || "cash") === "cash";
    if (willAutoDispatch) {
      return {
        error:
          "Dispenser note is required before dispatching an Rx-required medication (condition observed, counselling, validity).",
      };
    }
  }

  // OTC counter: auto-dispatch by default (customer walking out with meds).
  // Admin can uncheck "Mark as dispatched" to keep it as a paid reservation.
  const autoDispatch =
    formData.get("autoDispatch") !== "off" &&
    (source === "counter" || formData.get("autoDispatch") === "on");
  const fulfillment =
    String(formData.get("fulfillment") || "").trim() ||
    (autoDispatch ? "immediate" : "reserve");
  const guestName = String(formData.get("customerName") || "").trim() || null;
  const guestPhoneRaw =
    String(formData.get("customerPhone") || formData.get("mpesaPhone") || "").trim() || null;
  const { formatMpesaPhone } = await import("@/app/lib/services/daraja");
  const guestPhone = guestPhoneRaw ? formatMpesaPhone(guestPhoneRaw) : null;

  const {
    applyStockChange,
    notifyStockThreshold,
    InsufficientStockError,
  } = await import("@/app/lib/services/stock");

  let stockResult: Awaited<ReturnType<typeof applyStockChange>> | null = null;
  let orderId = "";

  try {
    const order = await prisma.$transaction(
      async (tx) => {
      // ── PRESCRIPTION-REQUIRED DISPENSING PATH ──────────────────
      if (med.prescriptionRequired || formData.get("prescriptionId")) {
        const { createPrescriptionFill } = await import("@/app/lib/services/commerce/prescription-fills");

        // Guarantee customer anchor for prescription and fill tracking
        if (!finalCustomerId) {
          const walkInName = String(formData.get("customerName") || "Walk-in Patient").trim();
          const walkInPhone = guestPhone || String(formData.get("customerPhone") || "").trim() || null;
          const walkInEmail = customerEmail || `patient-${Date.now()}@pharmacy.internal`;

          const u = await tx.user.create({
            data: {
              email: walkInEmail.toLowerCase(),
              role: "customer" as const,
              emailVerified: false,
            },
          });
          const p = await tx.customerProfile.create({
            data: {
              userId: u.id,
              fullName: walkInName,
              phone: walkInPhone,
            },
          });
          finalCustomerId = p.id;
        }

        let targetRxId = String(formData.get("prescriptionId") || "").trim();

        // If no existing prescription selected, automatically create the new prescription
        if (!targetRxId) {
          const prescriber = String(formData.get("prescriber") || "Licensed Prescriber").trim();
          const prescriberLicense = String(formData.get("prescriberLicense") || "").trim();
          const patientNationalId = String(formData.get("patientNationalId") || "").trim();
          const rxRef = String(formData.get("rxReference") || `RX-${Date.now().toString(36).toUpperCase()}`).trim();
          const refillsRemaining = Math.max(0, Number(formData.get("refillsRemaining") || 0));
          const daysSupply = Number(formData.get("daysSupply") || 30);

          const rx = await tx.prescription.create({
            data: {
              customerId: finalCustomerId,
              medicationId,
              medicineName: medName,
              prescriber,
              rxReference: rxRef,
              dosage: dosage || "As directed by prescriber",
              quantity,
              unitPrice,
              daysSupply,
              refillsRemaining,
              status: "active",
              notes: [
                dispenserNote ? `[Dispenser Note]: ${dispenserNote}` : null,
                prescriberLicense ? `Prescriber License: ${prescriberLicense}` : null,
                patientNationalId ? `Patient National ID: ${patientNationalId}` : null,
                notes,
              ]
                .filter(Boolean)
                .join("\n") || "Created via counter dispensing",
            },
          });
          targetRxId = rx.id;
        }

        // Convert prescription into a commercial fill with exactly ONE stock deduction
        const fillResult = await createPrescriptionFill(tx, {
          prescriptionId: targetRxId,
          actorId: user.id,
          manualUnitPrice: unitPrice,
          discountAmount: discount,
          markDispatched: autoDispatch,
          markPaid,
          paymentMethod: paymentMethod as PaymentMethod,
          notes: [dispenserNote, reason ? `Reason: ${reason}` : null].filter(Boolean).join(" · ") || null,
        });

        // Update the order with counter dispenser metadata
        await tx.order.update({
          where: { id: fillResult.orderId },
          data: {
            reason,
            dispenserNote: dispenserNote || null,
            dispenserNoteAt: dispenserNote ? new Date() : null,
            dispenserNoteById: dispenserNote ? user.id : null,
            guestName: guestName,
            guestPhone: guestPhone,
          },
        });

        if (couponId) {
          await tx.coupon.update({
            where: { id: couponId },
            data: { redemptions: { increment: 1 } },
          });
        }

        return { id: fillResult.orderId };
      }

      // ── STANDARD OTC COUNTER SALES PATH ─────────────────────────
      const initialStatus = markPaid
        ? autoDispatch
          ? "fulfilled"
          : "paid"
        : "pending";

      const { deriveInitialStages } = await import("@/app/lib/services/commerce/orders");
      const { recordCommerceEvent } = await import("@/app/lib/services/commerce/events");
      const { createReservation } = await import("@/app/lib/services/commerce/reservations");
      const unitCost = Number(med.purchasePrice ?? 0);
      const grossAmount = unitPrice * quantity;
      const netAmount = Math.max(0, grossAmount - discount);
      const grossProfit = netAmount - unitCost * quantity;
      const stages = deriveInitialStages({
        type: "OTC_PURCHASE",
        source,
        isCounterSale: source === "counter",
        markPaid,
        autoDispatch,
        fulfillment: fulfillment === "delivery" ? "delivery" : autoDispatch ? "immediate" : "reserve",
      });

      const o = await tx.order.create({
        data: {
          customerId: finalCustomerId,
          source,
          status: initialStatus,
          total,
          type: stages.type,
          lifecycleStatus: stages.lifecycleStatus,
          paymentStage: stages.paymentStage,
          fulfillmentStage: stages.fulfillmentStage,
          currency: "KES",
          subtotal: grossAmount,
          discountTotal: discount,
          taxTotal: 0,
          netTotal: netAmount,
          amountPaid: markPaid ? netAmount : 0,
          amountRefunded: 0,
          amountDue: markPaid ? 0 : netAmount,
          reservedAt: stages.reservedAt,
          expiresAt: stages.expiresAt,
          paidAt: stages.paidAt,
          fulfilledAt: stages.fulfilledAt,
          dispatchedAt: stages.dispatchedAt,
          notes: [notes, dosage ? `Dosage: ${dosage}` : null].filter(Boolean).join("\n") || null,
          reason,
          dispenserNote: dispenserNote || null,
          dispenserNoteAt: dispenserNote ? new Date() : null,
          dispenserNoteById: dispenserNote ? user.id : null,
          guestName: finalCustomerId ? null : guestName,
          guestPhone: guestPhone,
          guestEmail: String(formData.get("customerEmail") || "").trim() || null,
          fulfillment: fulfillment === "delivery" ? "delivery" : autoDispatch ? "immediate" : "reserve",
          dispatchedById: markPaid && autoDispatch ? user.id : null,
          servedById: user.id,
          items: {
            create: {
              medicationId,
              name: medName,
              quantity,
              unitPrice,
              discountApplied: discount,
              unitCostSnapshot: unitCost,
              grossAmount,
              netAmount,
              grossProfit,
              taxAmount: 0,
              currency: "KES",
              pricingRule: "catalogue",
              couponId,
            },
          },
        },
      });

      // Stock handling for OTC sale
      if (stages.fulfillmentStage === "fulfilled" && autoDispatch) {
        stockResult = await applyStockChange(tx, {
          inventoryId: medicationId,
          quantityDelta: -quantity,
          reason: "sale",
          notes: `Counter OTC sale × ${quantity}`,
          relatedType: "order",
          relatedId: o.id,
          actorId: user.id,
        });
      } else {
        try {
          await createReservation(tx, {
            orderId: o.id,
            inventoryId: medicationId,
            quantity,
            createdById: user.id,
            expiresAt: stages.expiresAt,
          });
          stockResult = null;
        } catch (err) {
          if (err instanceof Error && err.message !== "reservation_already_exists") {
            throw err;
          }
        }
      }

      await recordCommerceEvent(tx, {
        eventType: "order_created",
        entityType: "order",
        entityId: o.id,
        orderId: o.id,
        customerId: finalCustomerId ?? null,
        actorId: user.id,
        amount: netAmount,
        metadata: { source, type: stages.type, quantity, medicationId },
      });

      if (markPaid) {
        await tx.payment.create({
          data: {
            orderId: o.id,
            customerId: finalCustomerId,
            amount: total,
            provider: "cash",
            status: "completed",
            providerRef: `CASH-${o.id.slice(0, 8).toUpperCase()}`,
            initiatedById: user.id,
            paidAt: new Date(),
          },
        });
      }

      if (couponId) {
        await tx.coupon.update({
          where: { id: couponId },
          data: { redemptions: { increment: 1 } },
        });
      }

      return o;
    }, { maxWait: 15000, timeout: 30000 });
    orderId = order.id;
  } catch (e) {
    if (e instanceof InsufficientStockError) {
      return {
        error: `Insufficient stock for ${e.medicationName}. Available: ${e.available}, requested: ${e.required}.`,
      };
    }
    throw e;
  }

  if (stockResult) await notifyStockThreshold(stockResult);

  await writeAuditLog(user.id, "order_created", "order", orderId, {
    customerId: finalCustomerId,
    medicationId,
    quantity,
    total,
    paymentMethod,
    markPaid,
    autoDispatch,
    fulfillment,
  });
  revalidatePath("/admin/orders");
  revalidatePath("/admin/medications");
  revalidatePath("/admin/inventory");
  if (finalCustomerId) revalidatePath(`/admin/customers/${finalCustomerId}`);

  if (paymentMethod === "daraja") {
    return {
      success: `Order created (KES ${total}). Send STK push — customer enters PIN on their phone.`,
      orderId,
      startStk: true,
      stkPhone: guestPhone || undefined,
    };
  }

  return {
    success: markPaid
      ? autoDispatch
        ? `Sale recorded, paid (cash) & dispatched. Total: KES ${total}.`
        : `Sale recorded & paid (cash), held for later dispatch. Total: KES ${total}.`
      : `Order created (pending payment). Total: KES ${total}.`,
    orderId,
  };
}

export async function adminMarkOrderPaidAction(formData: FormData) {
  const user = await staff("payments.collect");
  const id = String(formData.get("id") || "");
  const provider = (String(formData.get("provider") || "cash") as "cash" | "card" | "other" | "daraja");
  const autoDispatch = formData.get("autoDispatch") !== "off";
  const dispenserNote = String(formData.get("dispenserNote") || "").trim() || null;
  if (!id) return { error: "Order id required." };

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          medication: {
            select: { prescriptionRequired: true, overTheCounter: true },
          },
        },
      },
    },
  });
  if (!order) return { error: "Order not found." };
  if (order.status === "paid" || order.status === "fulfilled" || order.status === "waived") {
    return { error: "Order already settled." };
  }

  const doDispatch =
    autoDispatch &&
    (order.fulfillment === "immediate" || order.source === "counter" || formData.get("autoDispatch") === "on");

  // Rx gate also applies on paid+dispatch from the settle panel.
  if (doDispatch) {
    const hasRxItem = order.items.some(
      (i) => i.medication?.prescriptionRequired === true && i.medication?.overTheCounter !== true,
    );
    const noteToUse = dispenserNote || order.dispenserNote;
    if (hasRxItem && !noteToUse) {
      return {
        error:
          "Dispenser note required before dispatching Rx medication — record condition observed, counselling, and validity.",
      };
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id },
      data: {
        status: doDispatch ? "fulfilled" : "paid",
        ...(doDispatch
          ? { dispatchedAt: new Date(), dispatchedById: user.id }
          : {}),
        ...(dispenserNote
          ? {
              dispenserNote,
              dispenserNoteAt: new Date(),
              dispenserNoteById: user.id,
            }
          : {}),
      },
    });
    await tx.payment.create({
      data: {
        orderId: id,
        customerId: order.customerId,
        amount: order.total,
        provider,
        status: "completed",
        providerRef: `${provider.toUpperCase()}-${id.slice(0, 8).toUpperCase()}`,
        initiatedById: user.id,
      },
    });
  });

  await writeAuditLog(user.id, "order_marked_paid", "order", id, { provider, doDispatch });
  revalidatePath("/admin/orders");
  return {
    success: doDispatch
      ? "Order marked paid & dispatched."
      : "Order marked as paid (awaiting dispatch).",
  };
}

/** Hand over a paid remote/reservation order to the customer. */
export async function adminDispatchOrderAction(formData: FormData) {
  const user = await staff("orders.create");
  const id = String(formData.get("id") || "");
  if (!id) return { error: "Order id required." };

  const dispenserNote = String(formData.get("dispenserNote") || "").trim() || null;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          medication: {
            select: { prescriptionRequired: true, overTheCounter: true },
          },
        },
      },
    },
  });
  if (!order) return { error: "Order not found." };

  // Verification gate: Rx-required lines need a dispenser clinical note before handoff.
  const hasRxItem = order.items.some(
    (i) => i.medication?.prescriptionRequired === true && i.medication?.overTheCounter !== true,
  );
  const noteToUse = dispenserNote || order.dispenserNote;
  if (hasRxItem && !noteToUse) {
    return {
      error:
        "Dispenser note required before dispatching Rx medication — record condition observed, counselling, and validity.",
    };
  }

  if (dispenserNote) {
    await prisma.order.update({
      where: { id },
      data: {
        dispenserNote,
        dispenserNoteAt: new Date(),
        dispenserNoteById: user.id,
      },
    });
  }

  const { dispatchOrder } = await import("@/app/lib/services/payments");
  const result = await dispatchOrder({ orderId: id, actorId: user.id });
  if (!result.ok) return { error: result.error };

  await writeAuditLog(user.id, "order_dispatched", "order", id, {
    hasRxItem,
    dispenserNotePresent: Boolean(noteToUse),
  });
  revalidatePath("/admin/orders");
  return { success: "Order marked as dispatched." };
}

/** Undo auto-dispatch — keep paid, hold for later handoff. */
export async function adminUndispatchOrderAction(formData: FormData) {
  const user = await staff("orders.create");
  const id = String(formData.get("id") || "");
  if (!id) return { error: "Order id required." };

  const { undispatchOrder } = await import("@/app/lib/services/payments");
  const result = await undispatchOrder({ orderId: id, actorId: user.id });
  if (!result.ok) return { error: result.error };

  await writeAuditLog(user.id, "order_undispatched", "order", id, {});
  revalidatePath("/admin/orders");
  return { success: "Dispatch cleared — order held as paid reservation." };
}

export async function adminWaiveOrderAction(formData: FormData) {
  const user = await staff("payments.void");
  const id = String(formData.get("id") || "");
  const scope = String(formData.get("scope") || "one_time") as "one_time" | "recurring_until" | "recurring_permanent";
  const reason = String(formData.get("reason") || "") || null;
  const until = formData.get("until")
    ? parseLocalDateInput(String(formData.get("until")))
    : null;
  if (!id) return;

  // ── Commerce ledger path (audit §47) ──
  // markOrderWaived handles paymentStage, amountDue, CommerceEvent, and order
  // financial recompute atomically. We still mirror the legacy waived payment
  // row so existing dashboards (which sum Payment.amount by status=waived)
  // keep working.
  await prisma.$transaction(async (tx) => {
    const { markOrderWaived } = await import("@/app/lib/services/commerce/orders");
    await markOrderWaived(tx, {
      orderId: id,
      actorId: user.id,
      reason,
      scope,
      until,
    });
    // Mirror a waived payment row for back-compat with existing dashboards.
    const order = await tx.order.findUnique({ where: { id }, select: { customerId: true, netTotal: true, total: true } });
    if (order) {
      await tx.payment.create({
        data: {
          orderId: id,
          customerId: order.customerId,
          amount: Number(order.netTotal || order.total || 0),
          provider: "other",
          status: "waived",
          providerRef: `WAIVE-${id.slice(0, 8).toUpperCase()}`,
          failureReason: reason,
          paidAt: new Date(),
        },
      }).catch(() => {
        /* may already exist */
      });
    }
  });
  await writeAuditLog(user.id, "order_waived", "order", id, { scope, reason });
  revalidatePath("/admin/orders");
}

/**
 * Refund an order's completed payment. Creates a first-class Refund row,
 * recomputes the order's financials, and (for non-Daraja providers) marks
 * the refund completed immediately. Audit §14.
 */
export async function adminRefundOrderAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await staff("payments.refund");
    const orderId = String(formData.get("orderId") || "");
    const paymentId = String(formData.get("paymentId") || "");
    const amountStr = String(formData.get("amount") || "0");
    const reason = String(formData.get("reason") || "") || null;
    const provider = String(formData.get("provider") || "cash") as "cash" | "daraja" | "card" | "other";

    if (!orderId || !paymentId) return { error: "Order and payment are required." };
    const amount = Number(amountStr);
    if (!Number.isFinite(amount) || amount <= 0) return { error: "Refund amount must be greater than zero." };

    const { createRefund } = await import("@/app/lib/services/commerce/refunds");
    const result = await createRefund({
      paymentId,
      amount,
      reason: reason ?? undefined,
      provider,
      createdById: user.id,
      approvedById: user.id,
      markCompleted: provider !== "daraja",
    });

    if (!result.ok) return { error: result.error };

    await writeAuditLog(user.id, "refund_created", "order", orderId, {
      paymentId,
      refundId: result.refundId,
      amount,
      reason,
      provider,
    });
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders?orderId=${orderId}`);
    return { success: `Refund of KES ${amount.toFixed(0)} recorded.` };
  } catch (e) {
    console.error("[adminRefundOrder]", e);
    return { error: e instanceof Error ? e.message : "Failed to process refund." };
  }
}

/**
 * Cancel an order with full commerce-side cleanup (audit §67.6).
 * Releases any active reservation, marks the order cancelled, optionally
 * auto-refunds any completed payments.
 */
export async function adminCancelOrderAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await staff("orders.refund");
    const orderId = String(formData.get("orderId") || "");
    const reason = String(formData.get("reason") || "cancelled_by_staff") || "cancelled_by_staff";
    const autoRefund = formData.get("autoRefund") === "on";
    if (!orderId) return { error: "Order id required." };

    const { cancelOrder } = await import("@/app/lib/services/commerce/fulfillment");
    const result = await cancelOrder({
      orderId,
      actorId: user.id,
      reason,
      autoRefund,
      refundReason: reason,
    });

    if (!result.ok) return { error: result.error };

    await writeAuditLog(user.id, "order_cancelled", "order", orderId, {
      reason,
      autoRefund,
      refundId: result.refundId ?? null,
    });
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders?orderId=${orderId}`);
    return { success: `Order cancelled.${autoRefund && result.refundId ? " Refund initiated." : ""}` };
  } catch (e) {
    console.error("[adminCancelOrder]", e);
    return { error: e instanceof Error ? e.message : "Failed to cancel order." };
  }
}

// ── Inventory ops: receive / adjust / lots ────────────────────

/** Receive stock (goods-in) — increments inventory + optional lot (batch/expiry). */
