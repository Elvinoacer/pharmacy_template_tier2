import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { adminCreateMedicationAction } from "@/app/actions/admin";
import { listActiveCategoryOptions } from "@/app/lib/medication-categories";
import {
  listDosageForms,
  listRoutes,
  listPregnancyCategories,
  listManufacturers,
  listActiveIngredients,
  listClinicalTags,
} from "@/app/lib/medication-lookups";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { InventoryOpsPanel } from "@/app/components/admin/InventoryOpsPanel";
import MedicationFormWithDefaults from "./MedicationFormWithDefaults";
import { ArrowLeft, Boxes, Eye, Package, Pill } from "lucide-react";

export const metadata = { title: "Edit medication" };

export default async function EditMedicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { id } = await params;

  const [
    inv,
    categories,
    dosageForms,
    routes,
    pregnancyCategories,
    manufacturers,
    activeIngredients,
    clinicalTags,
    lots,
    movements,
  ] = await Promise.all([
    prisma.pharmacyInventory
      .findUnique({
        where: { id },
        include: {
          medicationMaster: {
            include: {
              activeIngredients: { select: { activeIngredientId: true } },
              clinicalTags: { select: { clinicalTagId: true } },
            },
          },
        },
      })
      .catch((err) => {
        console.error("[admin/medications/[id]] lookup failed:", err);
        return null;
      }),
    listActiveCategoryOptions(),
    listDosageForms(),
    listRoutes(),
    listPregnancyCategories(),
    listManufacturers(),
    listActiveIngredients(),
    listClinicalTags(),
    prisma.inventoryLot
      .findMany({
        where: { pharmacyInventoryId: id },
        orderBy: [{ active: "desc" }, { expiryDate: "asc" }],
      })
      .catch(() => []),
    prisma.stockMovement
      .findMany({
        where: { pharmacyInventoryId: id },
        orderBy: { createdAt: "desc" },
        take: 50,
      })
      .catch(() => []),
  ]);

  if (!inv) notFound();
  const med = inv.medicationMaster;

  const altIdList = (med.alternativeIds || "")
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const alternativeRows =
    altIdList.length > 0
      ? await prisma.medicationMaster
          .findMany({
            where: { id: { in: altIdList } },
            select: {
              id: true,
              name: true,
              category: true,
              genericName: true,
              strengthDisplay: true,
            },
          })
          .catch(() => [])
      : [];
  const altById = new Map(alternativeRows.map((r) => [r.id, r]));
  const alternativeOptions = altIdList
    .map((alternativeId) => altById.get(alternativeId))
    .filter(Boolean)
    .map((r) => ({
      id: r!.id,
      name: r!.name,
      category: r!.category,
      genericName: r!.genericName,
      strengthDisplay: r!.strengthDisplay,
    }));

  const defaults = {
    inventoryId: inv.id,
    masterId: med.id,
    name: med.name,
    slug: inv.slug,
    genericName: med.genericName,
    brandName: med.brandName || "",
    strengthValue: med.strengthValue != null ? String(med.strengthValue) : "",
    strengthUnit: med.strengthUnit || "",
    strengthDisplay: med.strengthDisplay || "",
    packSize: med.packSize || "",
    dosageFormId: med.dosageFormId || "",
    routeId: med.routeId || "",
    pregnancyCategoryId: med.pregnancyCategoryId || "",
    manufacturerId: med.manufacturerId || "",
    countryOfOrigin: med.countryOfOrigin || "",
    barcode: med.barcode || "",
    category: med.category,
    description: med.description || "",
    indications: med.indications || "",
    dosage: med.dosage || "",
    sideEffects: med.sideEffects || "",
    contraindications: med.contraindications || "",
    storage: med.storage || "",
    clinicalNotes: med.clinicalNotes || "",
    imageUrl: med.imageUrl || "",
    imageUrls: med.imageUrls || "",
    alternativeIds: med.alternativeIds || "",
    alternativeOptions,
    controlledDrug: med.controlledDrug,
    controlledDrugSchedule: med.controlledDrugSchedule || "",
    pediatricUse: med.pediatricUse,
    requiresRefrigeration: med.requiresRefrigeration,
    sku: inv.sku || "",
    price: String(Number(inv.price ?? 0)),
    purchasePrice: inv.purchasePrice != null ? String(inv.purchasePrice) : "",
    currentStock: String(inv.currentStock ?? 0),
    lowStockThreshold: String(inv.lowStockThreshold ?? 10),
    supplier: inv.supplier || "",
    shelfLocation: inv.shelfLocation || "",
    promotions: inv.promotions || "",
    overTheCounter: inv.overTheCounter,
    publicListing: inv.publicListing,
    prescriptionRequired: inv.prescriptionRequired,
    active: inv.active,
    activeIngredientIds: med.activeIngredients.map((ai) => ai.activeIngredientId),
    clinicalTagIds: med.clinicalTags.map((ct) => ct.clinicalTagId),
    acquisitionMethod: med.acquisitionMethod,
  };

  const stockState =
    inv.currentStock <= 0
      ? { label: "Out of stock", tone: "text-[var(--status-danger)]", bg: "bg-[var(--status-danger-soft)]" }
      : inv.currentStock <= inv.lowStockThreshold
        ? { label: "Low stock", tone: "text-[var(--status-warning)]", bg: "bg-[var(--status-warning-soft)]" }
        : { label: "In stock", tone: "text-[var(--status-success)]", bg: "bg-[var(--status-success-soft)]" };

  return (
    <AdminShell
      user={user}
      title={`Edit: ${med.name}`}
      subtitle="Clinical record, catalogue settings and stock operations in one workspace."
    >
      <div className="mx-auto w-full min-w-0 max-w-5xl space-y-5 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Link
            href="/admin/medications"
            className="group inline-flex min-h-11 w-fit items-center gap-2 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-sm font-semibold text-[var(--text-secondary)] transition [@media(hover:hover)]:hover:border-[var(--brand-primary)] [@media(hover:hover)]:hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4 transition-transform [@media(hover:hover)]:group-hover:-translate-x-0.5" />
            Back to catalogue
          </Link>
          <Link
            href="/admin/inventory"
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm font-semibold text-[var(--text-primary)] transition [@media(hover:hover)]:hover:border-[var(--brand-primary)]"
          >
            <Package className="h-4 w-4 text-[var(--brand-primary)]" />
            Inventory health
          </Link>
        </div>

        <section className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)]">
          <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:p-6">
            <div className="flex min-w-0 items-start gap-3 sm:items-center">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--brand-primary)]/20 bg-[var(--brand-soft)] text-[var(--brand-primary)] sm:h-12 sm:w-12">
                <Pill className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="break-words text-lg font-bold text-[var(--text-primary)] sm:text-xl">{med.name}</h2>
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${stockState.bg} ${stockState.tone}`}>
                    {stockState.label}
                  </span>
                </div>
                <p className="mt-1 text-sm capitalize text-[var(--text-secondary)]">
                  {med.category.replace(/-/g, " ")} · Completeness <span className="tabular-nums font-semibold">{med.enrichmentScore}%</span>
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">Stock on hand</p>
                <p className={`mt-1 text-lg font-bold tabular-nums ${stockState.tone}`}>{inv.currentStock}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">Selling price</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-[var(--text-primary)]">KES {Number(inv.price ?? 0).toLocaleString("en-KE")}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">Access rule</p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                  <Boxes className="h-4 w-4 text-[var(--brand-primary)]" />
                  {inv.overTheCounter ? "Over the counter" : inv.prescriptionRequired ? "Rx required" : "Standard"}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">Catalogue</p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                  <Eye className="h-4 w-4 text-[var(--brand-primary)]" />
                  {inv.publicListing ? "Public" : "Private"}
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 sm:p-5 lg:p-6">
            <MedicationFormWithDefaults
              action={adminCreateMedicationAction}
              defaults={defaults}
              categories={categories}
              dosageForms={dosageForms}
              routes={routes}
              pregnancyCategories={pregnancyCategories}
              manufacturers={manufacturers}
              activeIngredients={activeIngredients}
              clinicalTags={clinicalTags}
            />
          </div>
        </section>

        <InventoryOpsPanel
          inventoryId={inv.id}
          currentStock={inv.currentStock}
          lowStockThreshold={inv.lowStockThreshold}
          lots={lots.map((l) => ({
            id: l.id,
            batchNumber: l.batchNumber,
            expiryDate: l.expiryDate.toISOString(),
            quantity: l.quantity,
            active: l.active,
            receivedAt: l.receivedAt.toISOString(),
          }))}
          movements={movements.map((m) => ({
            id: m.id,
            reason: m.reason,
            quantityDelta: m.quantityDelta,
            balanceAfter: m.balanceAfter,
            notes: m.notes,
            relatedType: m.relatedType,
            createdAt: m.createdAt.toISOString(),
          }))}
        />
      </div>
    </AdminShell>
  );
}
