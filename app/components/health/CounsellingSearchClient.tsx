"use client";

import React, { useState, useMemo } from "react";
import { Search, ChevronRight } from "lucide-react";
import DigitalCounsellingCard from "./DigitalCounsellingCard";
import type { MedicationCounsellingProfile } from "@/app/lib/medication-counselling";
import {
  CURATED_COUNSELLING_PROFILES,
  generateDynamicCounsellingProfile,
} from "@/app/lib/medication-counselling";

export default function CounsellingSearchClient({
  allMedications,
}: {
  allMedications: Array<{
    slug: string;
    name: string;
    genericName: string;
    category: string;
    hasCuratedGuide: boolean;
  }>;
}) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedMedSlug, setSelectedMedSlug] = useState<string>("amoxicillin");

  const categories = useMemo(() => {
    const set = new Set(allMedications.map((m) => m.category));
    return ["all", ...Array.from(set)];
  }, [allMedications]);

  const filteredMeds = useMemo(() => {
    return allMedications.filter((med) => {
      const matchesCategory = selectedCategory === "all" || med.category === selectedCategory;
      const matchesQuery =
        !query.trim() ||
        med.name.toLowerCase().includes(query.toLowerCase()) ||
        med.genericName.toLowerCase().includes(query.toLowerCase()) ||
        med.category.toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [allMedications, selectedCategory, query]);

  const activeProfile = useMemo<MedicationCounsellingProfile>(() => {
    if (CURATED_COUNSELLING_PROFILES[selectedMedSlug]) {
      return CURATED_COUNSELLING_PROFILES[selectedMedSlug];
    }
    const foundMed = allMedications.find((m) => m.slug === selectedMedSlug);
    if (foundMed) {
      return generateDynamicCounsellingProfile(
        foundMed.name,
        foundMed.genericName,
        foundMed.category
      );
    }
    return CURATED_COUNSELLING_PROFILES.amoxicillin;
  }, [selectedMedSlug, allMedications]);

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] sm:p-6">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" aria-hidden="true" />
            <input
              type="search"
              inputMode="search"
              placeholder="Search medication name, generic ingredient, or condition…"
              aria-label="Search medications for counselling"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] py-2.5 pl-10 pr-4 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-soft)] md:text-sm"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={selectedCategory}
              aria-label="Filter by clinical category"
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base font-medium capitalize text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-soft)] md:text-sm"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "all" ? "All Clinical Categories" : cat.replace(/-/g, " ")}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-4">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Featured Guides:</span>
          {Object.entries(CURATED_COUNSELLING_PROFILES).map(([slug, profile]) => {
            const isSelected = selectedMedSlug === slug;
            return (
              <button
                key={slug}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedMedSlug(slug)}
                className={`min-h-11 rounded-full border px-3.5 text-xs font-semibold transition ${
                  isSelected
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
                }`}
              >
                {profile.brandNames[0]} ({profile.genericName})
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-4">
          <div className="flex items-center justify-between gap-2 px-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Select Medication ({filteredMeds.length})
            </p>
            <span className="text-xs text-[var(--text-secondary)]">12-pillar guides</span>
          </div>

          <div data-lenis-prevent className="max-h-[640px] space-y-2 overflow-y-auto overscroll-contain pr-1">
            {filteredMeds.map((med) => {
              const isSelected = selectedMedSlug === med.slug;
              return (
                <button
                  key={med.slug}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedMedSlug(med.slug)}
                  className={`flex min-h-16 w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? "border-[var(--brand-primary)] bg-[var(--brand-soft)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]"
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{med.name}</p>
                      {med.hasCuratedGuide && (
                        <span className="rounded-md bg-[var(--status-success-soft)] px-1.5 py-0.5 text-xs font-semibold text-[var(--status-success)]">
                          12-Pillar
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                      Generic: <span className="font-medium text-[var(--text-primary)]">{med.genericName}</span>
                    </p>
                    <span className="mt-1 inline-block rounded-full bg-[var(--bg-surface-subtle)] px-2.5 py-0.5 text-xs font-medium capitalize text-[var(--text-secondary)]">
                      {med.category.replace(/-/g, " ")}
                    </span>
                  </div>

                  <ChevronRight
                    className={`h-4 w-4 shrink-0 transition ${
                      isSelected ? "translate-x-0.5 text-[var(--brand-primary)]" : "text-[var(--text-tertiary)]"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}

            {filteredMeds.length === 0 && (
              <div className="rounded-xl border border-dashed border-[var(--border-control)] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--text-secondary)]">
                No medication found matching &quot;{query}&quot;. Try a generic name or speak with our pharmacist.
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0 lg:col-span-8">
          <DigitalCounsellingCard counselling={activeProfile} />
        </div>
      </div>
    </div>
  );
}
