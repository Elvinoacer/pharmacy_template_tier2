"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import ListingChrome from "@/app/components/listing/ListingChrome";
import { Aisle, EmptyShelf, ServicePoster, ServiceRow } from "@/app/components/listing/pieces";
import { joinMeta, shelfPrice } from "@/app/lib/listing-format";
import styles from "@/app/components/listing/listing.module.css";
import CareRadar, { type RadarItem } from "@/app/components/radar/CareRadar";
import { distanceKm, distanceLabel } from "@/app/lib/proximity";
import { setBrowseLocation } from "@/app/actions/browse-location";
import type { NetworkServiceListing } from "@/app/lib/services/network-catalog";

type ServiceSort = "near" | "price-asc" | "price-desc" | "bookable" | "name";

const VALID_CATEGORIES = new Set(["screening", "vaccine", "consultation"]);
const VALID_SORT_VALUES = new Set<string>(["near", "price-asc", "price-desc", "bookable", "name"]);

const SORT_LABELS: Record<ServiceSort, string> = {
  bookable: "Bookable first",
  near: "Nearest",
  "price-asc": "Price: low–high",
  "price-desc": "Price: high–low",
  name: "Name A–Z",
};

type Props = {
  services: NetworkServiceListing[];
  initialQuery: string;
  initialBookable: boolean;
  initialCategory?: string;
  initialSort?: ServiceSort;
  initialLocation?: { latitude: number; longitude: number } | null;
};

type Service = NetworkServiceListing & { calculatedDistance?: number | null };

const SERVICE_CATEGORIES = [
  { id: "screening", label: "Screenings" },
  { id: "vaccine", label: "Vaccines" },
  { id: "consultation", label: "Visits" },
];

function serviceMeta(service: Service) {
  const distance = service.calculatedDistance ?? service.distanceKm;
  return joinMeta([
    service.pharmacy.name,
    distance != null ? distanceLabel(distance) : null,
    service.duration,
    service.price != null ? shelfPrice(service.price, false) : null,
  ]);
}

export default function ServicesDirectory({
  services,
  initialQuery,
  initialBookable,
  initialCategory = "all",
  initialSort,
  initialLocation,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultSort: ServiceSort = initialLocation ? "near" : "bookable";
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    VALID_CATEGORIES.has(initialCategory) ? initialCategory : "all",
  );
  const [bookableOnly, setBookableOnly] = useState<boolean>(initialBookable);
  const [sort, setSort] = useState<ServiceSort>(initialSort ?? defaultSort);
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(
    initialLocation ? { lat: initialLocation.latitude, lng: initialLocation.longitude } : null,
  );
  const [locationState, setLocationState] = useState<"idle" | "loading" | "denied">("idle");
  const [viewMode, setViewMode] = useState<"shelf" | "radar">("shelf");

  const syncUrl = useCallback(
    (qVal: string, bookableVal: boolean, categoryVal: string, sortVal: ServiceSort) => {
      const params = new URLSearchParams();
      if (qVal.trim()) params.set("q", qVal.trim());
      if (bookableVal) params.set("bookable", "1");
      if (categoryVal && categoryVal !== "all") params.set("category", categoryVal);
      if (sortVal !== defaultSort) params.set("sort", sortVal);
      const qs = params.toString();
      router.replace(qs ? `/services?${qs}` : "/services", { scroll: false });
    },
    [router, defaultSort],
  );

  useEffect(() => {
    const currentQ = (searchParams.get("q") || "").trim();
    const currentBookable = searchParams.get("bookable") === "1";
    const rawCat = searchParams.get("category") || "all";
    const currentCat = VALID_CATEGORIES.has(rawCat) ? rawCat : "all";
    const rawSort = searchParams.get("sort") || "";
    const currentSort = VALID_SORT_VALUES.has(rawSort) ? (rawSort as ServiceSort) : defaultSort;

    if (
      currentQ === query.trim() &&
      currentBookable === bookableOnly &&
      currentCat === selectedCategory &&
      currentSort === sort
    ) {
      return;
    }
    const timer = window.setTimeout(() => syncUrl(query, bookableOnly, selectedCategory, sort), 350);
    return () => window.clearTimeout(timer);
  }, [query, bookableOnly, selectedCategory, sort, defaultSort, searchParams, syncUrl]);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationState("denied");
      return;
    }
    setLocationState("loading");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({ lat: coords.latitude, lng: coords.longitude });
        void setBrowseLocation(coords.latitude, coords.longitude);
        setSort("near");
        setLocationState("idle");
      },
      () => setLocationState("denied"),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
    );
  }, []);

  const itemsWithDistance = useMemo(() => {
    return services.map((service) => {
      const liveDist =
        position && service.pharmacy?.latitude != null && service.pharmacy?.longitude != null
          ? distanceKm(
              { latitude: position.lat, longitude: position.lng },
              { latitude: service.pharmacy.latitude, longitude: service.pharmacy.longitude },
            )
          : service.distanceKm ?? null;
      return { ...service, calculatedDistance: liveDist };
    });
  }, [services, position]);

  const filtered = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return itemsWithDistance.filter((item) => {
      if (bookableOnly && !item.bookable) return false;
      const text = `${item.title} ${item.short} ${item.description}`.toLowerCase();
      if (selectedCategory === "screening" && !/screen|check|test|pressure|sugar/.test(text)) return false;
      if (selectedCategory === "vaccine" && !/vaccin|immun|shot|dose/.test(text)) return false;
      if (selectedCategory === "consultation" && !/consult|counsel|doctor|review/.test(text)) return false;
      if (qLower) {
        const match =
          item.title.toLowerCase().includes(qLower) ||
          item.short.toLowerCase().includes(qLower) ||
          item.description.toLowerCase().includes(qLower) ||
          item.pharmacy.name.toLowerCase().includes(qLower) ||
          (item.pharmacy.city || "").toLowerCase().includes(qLower) ||
          item.benefits?.some((benefit) => benefit.toLowerCase().includes(qLower));
        if (!match) return false;
      }
      return true;
    });
  }, [itemsWithDistance, query, selectedCategory, bookableOnly]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (sort === "near") {
        const distA = a.calculatedDistance ?? Infinity;
        const distB = b.calculatedDistance ?? Infinity;
        if (distA !== distB) return distA - distB;
      }
      if (sort === "price-asc") {
        const priceA = a.price ?? Infinity;
        const priceB = b.price ?? Infinity;
        if (priceA !== priceB) return priceA - priceB;
      }
      if (sort === "price-desc") {
        const priceA = a.price ?? -1;
        const priceB = b.price ?? -1;
        if (priceA !== priceB) return priceB - priceA;
      }
      if (sort === "bookable" && a.bookable !== b.bookable) return a.bookable ? -1 : 1;
      if (sort === "name") return a.title.localeCompare(b.title);
      return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
    });
  }, [filtered, sort]);

  const radarItems: RadarItem[] = useMemo(
    () =>
      sorted.map((service) => ({
        id: service.id,
        name: service.title,
        type: "service" as const,
        latitude: service.pharmacy.latitude ?? null,
        longitude: service.pharmacy.longitude ?? null,
        distanceKm: service.calculatedDistance,
        detail: `${service.pharmacy.name}${service.pharmacy.city ? ` · ${service.pharmacy.city}` : ""}`,
        subDetail: service.short,
        price: service.price,
        phone: service.pharmacy.phone,
        whatsapp: service.pharmacy.whatsapp,
        actionLabel: service.bookable ? "Book Online" : "View Service",
        badge: service.bookable ? "Bookable" : "Enquire",
        href: service.href,
      })),
    [sorted],
  );

  const resetFilters = () => {
    setQuery("");
    setSelectedCategory("all");
    setBookableOnly(false);
    setSort(defaultSort);
    syncUrl("", false, "all", defaultSort);
  };

  const activeFilters: Array<{ id: string; label: string; onRemove: () => void }> = [];
  if (query.trim()) {
    activeFilters.push({
      id: "query",
      label: `Search: “${query.trim()}”`,
      onRemove: () => setQuery(""),
    });
  }
  if (selectedCategory !== "all") {
    const label = SERVICE_CATEGORIES.find((c) => c.id === selectedCategory)?.label ?? selectedCategory;
    activeFilters.push({
      id: "category",
      label: `Category: ${label}`,
      onRemove: () => setSelectedCategory("all"),
    });
  }
  if (bookableOnly) {
    activeFilters.push({
      id: "bookable",
      label: "Online booking",
      onRemove: () => setBookableOnly(false),
    });
  }
  if (sort !== defaultSort) {
    activeFilters.push({
      id: "sort",
      label: `Sort: ${SORT_LABELS[sort]}`,
      onRemove: () => setSort(defaultSort),
    });
  }

  const browsing = !query.trim() && selectedCategory === "all" && !bookableOnly;
  const posterTake = sorted.length <= 2 ? sorted.length : Math.min(browsing ? 6 : 3, sorted.length);
  const posters = sorted.slice(0, posterTake);
  const rows = sorted.slice(posterTake);
  const tuneCount = (selectedCategory !== "all" ? 1 : 0) + (bookableOnly ? 1 : 0);
  const summary = locationState === "denied" ? "Location is off" : null;

  return (
    <div id="services-directory" className="scroll-mt-28">
      <ListingChrome
        query={query}
        onQueryChange={setQuery}
        searchLabel="Search care"
        searchPlaceholder="Screening, vaccine, or pharmacy"
        chips={[
          {
            id: "all",
            label: "All",
            pressed: selectedCategory === "all" && !bookableOnly,
            onSelect: () => {
              setSelectedCategory("all");
              setBookableOnly(false);
            },
          },
          ...SERVICE_CATEGORIES.map((category) => ({
            id: category.id,
            label: category.label,
            pressed: selectedCategory === category.id,
            onSelect: () => setSelectedCategory((prev) => (prev === category.id ? "all" : category.id)),
          })),
        ]}
        count={sorted.length}
        countLabel={`${sorted.length} ${sorted.length === 1 ? "service" : "services"}`}
        sortValue={sort}
        sortOptions={[
          { value: "bookable", label: "Bookable first" },
          { value: "near", label: position ? "Nearest" : "Nearest (turn on location)", disabled: !position },
          { value: "price-asc", label: "Price, low to high" },
          { value: "price-desc", label: "Price, high to low" },
          { value: "name", label: "Name A–Z" },
        ]}
        onSort={(value) => setSort(value as ServiceSort)}
        toggles={[
          { id: "book", label: "Online booking", pressed: bookableOnly, onToggle: () => setBookableOnly((value) => !value) },
        ]}
        near={{
          label: locationState === "loading" ? "Finding you…" : position ? "Update my location" : "Use my location",
          busy: locationState === "loading",
          onClick: requestLocation,
        }}
        radar={{ on: viewMode === "radar", onChange: (on) => setViewMode(on ? "radar" : "shelf") }}
        tuneCount={tuneCount}
        summary={summary}
        onClear={resetFilters}
      />

      {activeFilters.length > 0 && (
        <div
          className="mb-5 flex flex-wrap items-center gap-2"
          aria-label="Active filters"
        >
          {activeFilters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={filter.onRemove}
              aria-label={`Remove ${filter.label} filter`}
              className="afyvia-focus-ring inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] shadow-[var(--elev-1)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)]"
            >
              <span className="max-w-[200px] truncate">{filter.label}</span>
              <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          ))}
          {activeFilters.length > 1 && (
            <button
              type="button"
              onClick={resetFilters}
              className="afyvia-focus-ring inline-flex min-h-9 cursor-pointer items-center px-2 text-xs font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
            >
              Clear all
            </button>
          )}
        </div>
      )}

      {viewMode === "radar" ? (
        <>
          <div className={styles.back}>
            <button type="button" className={styles.textLink} onClick={() => setViewMode("shelf")}>
              Back to care
            </button>
          </div>
          <CareRadar
            items={radarItems}
            userLocation={position}
            onRequestLocation={requestLocation}
            title="Care nearby"
            subtitle="Screenings, vaccines, and visits placed by distance."
            defaultType="service"
            hideTypeFilter
          />
        </>
      ) : sorted.length === 0 ? (
        <EmptyShelf
          title={query.trim() ? `No services match “${query.trim()}”` : "No services match these filters"}
        >
          <p>
            Try another word — e.g. “screening”, “vaccine” or “consultation” — or
            clear the filters to see every published service.
          </p>
          <div className={styles.emptyActions}>
            <button type="button" className={styles.primary} onClick={resetFilters}>
              Show all care
            </button>
          </div>
        </EmptyShelf>
      ) : (
        <>
          <h2 className={styles.sr}>Available now</h2>
          <div className={styles.posterRail} data-lenis-prevent-horizontal>
            {posters.map((service, index) => (
              <ServicePoster
                key={service.id}
                href={service.href}
                title={service.title}
                imageUrl={service.imageUrl}
                meta={serviceMeta(service)}
                action={service.bookable ? "Book online" : "View details"}
                priority={index === 0}
              />
            ))}
          </div>
          {rows.length > 0 ? (
            <Aisle title={rows.every((service) => !service.bookable) ? "Walk in or ask" : "More care"}>
              <div className={styles.rows}>
                {rows.map((service) => (
                  <ServiceRow
                    key={service.id}
                    href={service.href}
                    title={service.title}
                    imageUrl={service.imageUrl}
                    meta={serviceMeta(service)}
                    priceLabel={shelfPrice(service.price)}
                  />
                ))}
              </div>
            </Aisle>
          ) : null}
          <p className={styles.footnote}>Bookable visits can be requested online. The pharmacy confirms the time.</p>
        </>
      )}
    </div>
  );
}
