"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { distanceLabel } from "@/app/lib/proximity";
import TenantLink from "@/app/components/TenantLink";
import { formatPrice } from "@/app/lib/format";
import { resolveMedicineImage } from "@/app/lib/media-fallbacks";
import { ResilientImage } from "@/app/components/listing/pieces";
import { Badge } from "@/app/components/ui";
import { INTERACTIVE_CARD_CLASS } from "@/app/lib/motion";

/** Shape used by the public medicines grid (server catalog + image search). */
export type MedicineCatalogItem = {
  id: string;
  slug: string;
  /** Explicit pharmacy-aware destination for network catalogue cards. */
  href?: string;
  price: number;
  currentStock: number;
  availableStock?: number;
  distanceKm?: number | null;
  overTheCounter: boolean;
  prescriptionRequired: boolean;
  pharmacy?: {
    slug: string;
    name: string;
    city?: string | null;
    county?: string | null;
    logoUrl?: string | null;
  } | null;
  medicationMaster: {
    name: string;
    description: string | null;
    category: string;
    imageUrl: string | null;
  };
};

export default function MedicineCatalogCard({
  item,
  badge,
}: {
  item: MedicineCatalogItem;
  badge?: string | null;
}) {
  const master = item.medicationMaster;
  const inStock =
    (item.availableStock !== undefined
      ? item.availableStock
      : item.currentStock) > 0;
  const href = item.href || `/medicines/${item.slug}`;
  const isRxOnly = item.prescriptionRequired && !item.overTheCounter;
  const resolvedImg = resolveMedicineImage(
    master.imageUrl,
    master.category,
    master.name,
  );
  const fallbackImg = resolveMedicineImage(null, master.category, master.name);
  const distText =
    item.distanceKm != null ? distanceLabel(item.distanceKm) : null;

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)] ${INTERACTIVE_CARD_CLASS}`}
    >
      <TenantLink
        href={href}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-[var(--bg-surface-subtle)]"
        aria-label={`View ${master.name}`}
      >
        <ResilientImage
          src={resolvedImg}
          fallbackSrc={fallbackImg}
          alt={master.name}
          sizes="(max-width: 640px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          <Badge tone={isRxOnly ? "warning" : "success"} className="shadow-xs">
            {isRxOnly ? "Rx required" : "OTC"}
          </Badge>
        </div>
      </TenantLink>

      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            {master.category?.replace(/[-_]+/g, " ") || "Medicine"}
          </span>
          {distText && (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--brand-primary)]">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              {distText}
            </span>
          )}
        </div>

        <TenantLink href={href} className="mt-1.5 block">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--brand-primary)] sm:text-base">
            {master.name}
          </h3>
        </TenantLink>

        {badge && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {badge}
          </p>
        )}

        <div className="mt-2 flex items-center gap-1.5 text-xs font-medium">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              inStock
                ? "bg-[var(--status-success)]"
                : "bg-[var(--text-tertiary)]"
            }`}
            aria-hidden="true"
          />
          <span
            className={
              inStock
                ? "text-[var(--status-success)]"
                : "text-[var(--text-tertiary)]"
            }
          >
            {inStock ? "In stock" : "Currently unavailable"}
          </span>
        </div>

        {item.pharmacy && (
          <Link
            href={`/pharmacies/${item.pharmacy.slug}`}
            className="mt-1.5 inline-flex min-h-8 items-center gap-1 truncate text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--brand-primary)]"
          >
            <span className="truncate">{item.pharmacy.name}</span>
            <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          </Link>
        )}

        <TenantLink
          href={href}
          className="mt-auto flex min-h-10 items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-[var(--text-primary)]"
        >
          <strong className="clinical-num text-sm font-semibold tracking-tight sm:text-base">
            KES {formatPrice(Number(item.price))}
          </strong>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:bg-[var(--brand-primary)] group-hover:text-[var(--brand-on-primary)]">
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </TenantLink>
      </div>
    </article>
  );
}

export function MedicineCatalogGrid({
  items,
  badges,
}: {
  items: MedicineCatalogItem[];
  badges?: Record<string, string | null | undefined>;
}) {
  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
      {items.map((m) => (
        <MedicineCatalogCard key={m.id} item={m} badge={badges?.[m.id]} />
      ))}
    </div>
  );
}
