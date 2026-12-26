"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Camera,
  CornerDownLeft,
  FileUp,
  FlaskConical,
  HeartPulse,
  MapPin,
  Pill,
  RotateCw,
  Search,
  Stethoscope,
} from "lucide-react";
import { KENYA_SYNONYM_GROUPS } from "@/app/lib/search/synonyms";
import {
  MATCH_QUALITY_RANK,
  queryMatchQuality,
  splitHighlight,
} from "@/app/lib/search/fuzzy";
import styles from "./LandingEditorial.module.css";

const QUICK_INTENTS = [
  { label: "Upload Rx", href: "/prescription", icon: FileUp },
  { label: "Refill", href: "/refill", icon: RotateCw },
  { label: "Panadol", href: "/medicines?q=Panadol", icon: Pill },
  { label: "Blood pressure", href: "/medicines?q=Blood%20pressure", icon: HeartPulse },
] as const;

type SuggestionScope = "Medicine" | "Generic" | "Care" | "Shortcut";

interface SuggestionItem {
  id: string;
  label: string;
  subtitle: string;
  scope: SuggestionScope;
  href: string;
  keywords: readonly string[];
  fillValue?: string;
  priority: number;
}

function titleCase(value: string): string {
  return value.replace(/\b([a-z])/g, (char) => char.toUpperCase());
}

const CARE_SUGGESTIONS: readonly SuggestionItem[] = [
  {
    id: "care-malaria",
    label: "Malaria treatment & testing",
    subtitle: "Coartem, Duo-Cotecxin, rapid test",
    scope: "Care",
    href: "/medicines?q=malaria",
    keywords: ["malaria", "fever", "coartem", "artemether", "lumefantrine", "chills", "rdt"],
    fillValue: "malaria",
    priority: 95,
  },
  {
    id: "care-bp",
    label: "Blood pressure & screening",
    subtitle: "Amlodipine, Losartan, BP check",
    scope: "Care",
    href: "/services?q=blood%20pressure",
    keywords: ["bp", "blood pressure", "hypertension", "pressure", "heart", "screening", "amlodipine", "losartan"],
    fillValue: "blood pressure",
    priority: 94,
  },
  {
    id: "care-fever",
    label: "Fever & pain relief",
    subtitle: "Paracetamol (Panadol), Ibuprofen (Brufen)",
    scope: "Care",
    href: "/medicines?q=fever",
    keywords: ["fever", "pain", "headache", "flu", "aches", "panadol", "paracetamol", "brufen", "temperature"],
    fillValue: "fever",
    priority: 93,
  },
  {
    id: "care-cough",
    label: "Cough, cold & sore throat",
    subtitle: "Syrups, lozenges & antihistamines",
    scope: "Care",
    href: "/medicines?q=cough",
    keywords: ["cough", "cold", "flu", "throat", "congestion", "mucus", "chest"],
    fillValue: "cough",
    priority: 88,
  },
  {
    id: "care-allergy",
    label: "Allergy & hay fever relief",
    subtitle: "Cetirizine, Loratadine, Piriton",
    scope: "Care",
    href: "/medicines?q=allergy",
    keywords: ["allergy", "allergic", "sneezing", "rash", "itch", "piriton", "cetirizine", "zyrtec", "hives"],
    fillValue: "allergy",
    priority: 86,
  },
  {
    id: "care-diabetes",
    label: "Diabetes & blood sugar",
    subtitle: "Metformin, insulin & sugar screening",
    scope: "Care",
    href: "/medicines?q=diabetes",
    keywords: ["diabetes", "sugar", "glucose", "blood sugar", "insulin", "metformin", "glucophage"],
    fillValue: "diabetes",
    priority: 85,
  },
  {
    id: "care-stomach",
    label: "Stomach, acidity & ulcer care",
    subtitle: "Omeprazole, antacids, ORS",
    scope: "Care",
    href: "/medicines?q=omeprazole",
    keywords: ["stomach", "ulcer", "acid", "acidity", "heartburn", "gas", "gastritis", "diarrhoea", "diarrhea", "ors"],
    fillValue: "stomach",
    priority: 84,
  },
  {
    id: "care-asthma",
    label: "Asthma & breathing relief",
    subtitle: "Salbutamol (Ventolin) inhalers",
    scope: "Care",
    href: "/medicines?q=salbutamol",
    keywords: ["asthma", "inhaler", "wheezing", "breathing", "ventolin", "salbutamol"],
    fillValue: "asthma",
    priority: 82,
  },
  {
    id: "care-skin",
    label: "Skin & antifungal care",
    subtitle: "Canesten, creams & wound antiseptics",
    scope: "Care",
    href: "/medicines?q=clotrimazole",
    keywords: ["skin", "fungal", "rash", "eczema", "ringworm", "cream", "wound", "canesten"],
    fillValue: "skin",
    priority: 78,
  },
  {
    id: "care-vaccine",
    label: "Vaccinations & travel shots",
    subtitle: "Flu, Hepatitis B, Yellow Fever & more",
    scope: "Care",
    href: "/vaccinations",
    keywords: ["vaccine", "vaccination", "immunization", "flu shot", "jab", "travel"],
    fillValue: "vaccination",
    priority: 82,
  },
  {
    id: "care-screening",
    label: "Health screenings",
    subtitle: "Blood pressure, blood sugar, BMI & lab checks",
    scope: "Care",
    href: "/services?category=screening",
    keywords: ["screening", "checkup", "test", "bp", "sugar", "bmi", "clinic"],
    fillValue: "screening",
    priority: 80,
  },
];

const SHORTCUT_SUGGESTIONS: readonly SuggestionItem[] = [
  {
    id: "shortcut-rx",
    label: "Upload a prescription",
    subtitle: "Let licensed pharmacies check stock & quote",
    scope: "Shortcut",
    href: "/prescription",
    keywords: ["prescription", "rx", "upload", "doctor", "note", "photo"],
    priority: 92,
  },
  {
    id: "shortcut-pharmacy",
    label: "Find a pharmacy",
    subtitle: "Browse verified pharmacies near you",
    scope: "Shortcut",
    href: "/pharmacies",
    keywords: ["pharmacy", "pharmacies", "chemist", "near", "nearby", "location", "nairobi", "mombasa", "kisumu", "shop"],
    priority: 90,
  },
  {
    id: "shortcut-refill",
    label: "Request a refill",
    subtitle: "Reorder chronic or regular medicines fast",
    scope: "Shortcut",
    href: "/refill",
    keywords: ["refill", "reorder", "repeat", "chronic", "monthly"],
    priority: 86,
  },
  {
    id: "shortcut-feel",
    label: "How do you feel?",
    subtitle: "Guided symptom check-in to find the right care",
    scope: "Shortcut",
    href: "/how-do-you-feel",
    keywords: ["symptom", "symptoms", "sick", "unwell", "help", "feel", "triage"],
    priority: 79,
  },
];

const POPULAR_TERMS = new Set([
  "paracetamol",
  "panadol",
  "panadol extra",
  "ibuprofen",
  "brufen",
  "amoxicillin",
  "amoxil",
  "augmentin",
  "coartem",
  "cetirizine",
  "zyrtec",
  "piriton",
  "salbutamol",
  "ventolin",
  "omeprazole",
  "flagyl",
  "metronidazole",
  "metformin",
  "amlodipine",
  "losartan",
  "ors",
]);

/** Build the pure client-side typeahead index once from Kenya synonym groups. */
const SUGGESTION_INDEX: readonly SuggestionItem[] = (() => {
  const items: SuggestionItem[] = [];
  const seenIds = new Set<string>();

  for (const group of KENYA_SYNONYM_GROUPS) {
    const genericLabel = titleCase(group.generic);
    const topBrands = group.brands.slice(0, 3).map(titleCase);
    const genericKey = group.generic.toLowerCase();

    const genericId = `gen-${genericKey}`;
    if (!seenIds.has(genericId)) {
      seenIds.add(genericId);
      items.push({
        id: genericId,
        label: genericLabel,
        subtitle: topBrands.length > 0 ? `Brands: ${topBrands.join(", ")}` : "Generic medicine",
        scope: "Generic",
        href: `/medicines?q=${encodeURIComponent(genericLabel)}`,
        keywords: [genericKey, ...group.brands.map((b) => b.toLowerCase()), ...(group.aliases ?? []).map((a) => a.toLowerCase())],
        fillValue: genericLabel,
        priority: POPULAR_TERMS.has(genericKey) ? 90 : 60,
      });
    }

    for (const brand of group.brands) {
      const brandKey = brand.toLowerCase();
      const brandLabel = titleCase(brand);
      const brandId = `med-${brandKey}`;
      if (seenIds.has(brandId)) continue;
      seenIds.add(brandId);
      items.push({
        id: brandId,
        label: brandLabel,
        subtitle: `Generic: ${genericLabel}`,
        scope: "Medicine",
        href: `/medicines?q=${encodeURIComponent(brandLabel)}`,
        keywords: [brandKey, genericKey, ...(group.aliases ?? []).map((a) => a.toLowerCase())],
        fillValue: brandLabel,
        priority: POPULAR_TERMS.has(brandKey) ? 92 : 55,
      });
    }
  }

  return [...items, ...CARE_SUGGESTIONS, ...SHORTCUT_SUGGESTIONS];
})();

const EMPTY_FOCUS_DEFAULTS: readonly SuggestionItem[] = [
  SHORTCUT_SUGGESTIONS[0],
  SHORTCUT_SUGGESTIONS[1],
  CARE_SUGGESTIONS[0],
  CARE_SUGGESTIONS[1],
  SUGGESTION_INDEX.find((i) => i.id === "med-panadol")!,
  SUGGESTION_INDEX.find((i) => i.id === "gen-amoxicillin")!,
].filter(Boolean);

function scoreSuggestion(item: SuggestionItem, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;

  const labelLower = item.label.toLowerCase();
  const labelQuality = queryMatchQuality(q, labelLower);

  let best = 0;
  if (labelQuality !== "none") {
    // Reward exact / prefix / contains strongly; keep fuzzy available for typos.
    const tierScore = MATCH_QUALITY_RANK[labelQuality] * 100;
    const prefixBoost = labelLower.startsWith(q) ? 60 : 0;
    best = tierScore + prefixBoost;
  }

  // Word-boundary prefix match inside multi-word labels (e.g. "pressure" -> "Blood pressure").
  if (labelLower.split(/[\s,/()-]+/).some((word) => word.startsWith(q))) {
    best = Math.max(best, 440);
  }

  for (const kw of item.keywords) {
    if (kw === q) {
      best = Math.max(best, item.scope === "Care" || item.scope === "Shortcut" ? 495 : 430);
      break;
    }
    if (kw.startsWith(q)) {
      best = Math.max(best, item.scope === "Care" || item.scope === "Shortcut" ? 450 : 380);
    } else if (q.length >= 3 && kw.includes(q)) {
      best = Math.max(best, 290);
    } else if (q.length >= 4) {
      const kwQuality = queryMatchQuality(q, kw);
      if (kwQuality === "fuzzy") {
        best = Math.max(best, 160);
      }
    }
  }

  if (best === 0) return 0;
  // Slightly prefer shorter exact-ish labels and popular Kenya medicines.
  return best + item.priority * 0.4 - Math.min(item.label.length, 40) * 0.25;
}

const SCOPE_BADGE_CLASSES: Record<SuggestionScope, string> = {
  Medicine: "bg-[var(--brand-soft)] text-[var(--brand-primary)]",
  Generic: "bg-[var(--status-success-soft)] text-[var(--status-success)]",
  Care: "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]",
  Shortcut: "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]",
};

function ScopeIcon({ scope }: { scope: SuggestionScope }) {
  switch (scope) {
    case "Medicine":
      return <Pill className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />;
    case "Generic":
      return <FlaskConical className="h-4 w-4 text-[var(--status-success)]" aria-hidden="true" />;
    case "Care":
      return <Stethoscope className="h-4 w-4 text-[var(--accent-warm-icon)]" aria-hidden="true" />;
    case "Shortcut":
      return <MapPin className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />;
  }
}

/**
 * Baymard autocomplete highlight: when the user typed a literal prefix,
 * render the typed prefix normally and bold the predicted completion suffix.
 * Otherwise, bold the matched segment from `splitHighlight`.
 */
function renderSuggestionLabel(label: string, query: string) {
  const q = query.trim();
  if (!q) return <span>{label}</span>;

  const lowerLabel = label.toLowerCase();
  const lowerQuery = q.toLowerCase();
  if (lowerLabel.startsWith(lowerQuery)) {
    return (
      <span>
        <span className="font-normal text-[var(--text-secondary)]">
          {label.slice(0, q.length)}
        </span>
        <strong className="font-semibold text-[var(--text-primary)]">
          {label.slice(q.length)}
        </strong>
      </span>
    );
  }

  const parts = splitHighlight(label, q);
  if (parts) {
    return (
      <span>
        <span className="font-normal text-[var(--text-secondary)]">{parts.before}</span>
        <strong className="font-semibold text-[var(--text-primary)]">{parts.match}</strong>
        <span className="font-normal text-[var(--text-secondary)]">{parts.after}</span>
      </span>
    );
  }

  return <span className="font-medium text-[var(--text-primary)]">{label}</span>;
}

const emptySubscribe = () => () => {};

interface DropdownPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

/**
 * Compact tactile search capsule for `/` with instant (<50ms) client-side
 * Kenya brand↔generic & symptom typeahead.
 * Single-row inline capsule on mobile (16px input, 40x40 camera icon, inline
 * submit pill) paired with a single-row scrollable quick-intent strip.
 */
export default function HeroSearchBar() {
  const router = useRouter();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [dropdownPosition, setDropdownPosition] = useState<DropdownPosition | null>(null);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }
      event.preventDefault();
      inputRef.current?.focus();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !containerRef.current?.contains(target) &&
        !listboxRef.current?.contains(target)
      ) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const suggestions = useMemo<readonly SuggestionItem[]>(() => {
    const trimmed = query.trim();
    if (!trimmed) return EMPTY_FOCUS_DEFAULTS;

    const scored: Array<{ item: SuggestionItem; score: number }> = [];
    for (const item of SUGGESTION_INDEX) {
      const score = scoreSuggestion(item, trimmed);
      if (score > 0) scored.push({ item, score });
    }
    scored.sort((a, b) => b.score - a.score);

    const top = scored.slice(0, 6).map((entry) => entry.item);
    const seen = new Set(top.map((item) => item.id));

    // Append direct clinical shortcuts when helpful so desktop shows up to 8 rows
    // and patients always have a 1-tap path to upload an Rx or find a pharmacy.
    for (const shortcut of [SHORTCUT_SUGGESTIONS[0], SHORTCUT_SUGGESTIONS[1]]) {
      if (top.length >= 8) break;
      if (!seen.has(shortcut.id)) {
        top.push(shortcut);
        seen.add(shortcut.id);
      }
    }
    return top;
  }, [query]);

  const showDropdown = isOpen && suggestions.length > 0;
  const activeOption = activeIndex >= 0 ? suggestions[activeIndex] : undefined;
  const displayedValue = activeOption?.fillValue ?? query;

  const updateDropdownPosition = useCallback(() => {
    const formEl = formRef.current;
    if (!formEl) return;
    const rect = formEl.getBoundingClientRect();
    const maxWidth = Math.max(0, window.innerWidth - 16);
    const width = Math.min(rect.width, maxWidth);
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    setDropdownPosition({
      top: rect.bottom + 8,
      left,
      width,
      maxHeight: Math.max(180, window.innerHeight - rect.bottom - 16),
    });
  }, []);

  useLayoutEffect(() => {
    if (!showDropdown || !isClient) {
      return;
    }
    updateDropdownPosition();
    window.addEventListener("resize", updateDropdownPosition);
    window.addEventListener("scroll", updateDropdownPosition, true);
    return () => {
      window.removeEventListener("resize", updateDropdownPosition);
      window.removeEventListener("scroll", updateDropdownPosition, true);
    };
  }, [showDropdown, isClient, updateDropdownPosition]);

  const isDropdownMounted = showDropdown && isClient && dropdownPosition !== null;

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(0);
        return;
      }
      setActiveIndex((prev) => (prev + 1 >= suggestions.length ? 0 : prev + 1));
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(suggestions.length - 1);
        return;
      }
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
      return;
    }

    if (event.key === "Escape") {
      if (isOpen) {
        event.preventDefault();
        setIsOpen(false);
        setActiveIndex(-1);
      }
      return;
    }

    if (event.key === "Enter" && showDropdown && activeOption) {
      event.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
      router.push(activeOption.href);
    }
  };

  return (
    <div ref={containerRef} className="relative z-20 min-w-0 space-y-2.5 sm:space-y-3">
      <div className="relative">
        <form
          ref={formRef}
          action="/medicines"
          method="GET"
          role="search"
          aria-label="Search medicines and conditions"
          className={`${styles.searchShell} group flex min-w-0 items-center gap-1.5 rounded-full p-1.5 pl-3 focus-within:border-[var(--brand-primary)]! focus-within:ring-2! focus-within:ring-[var(--border-focus)]! sm:gap-2 sm:p-2 sm:pl-3.5`}
        >
          <Search
            className="h-4 w-4 shrink-0 text-[var(--brand-primary)] transition-colors duration-150 group-focus-within:text-[var(--brand-primary-hover)] sm:h-[18px] sm:w-[18px]"
            aria-hidden="true"
          />

          <div className="min-w-0 flex-1">
            <label htmlFor="care-medicine" className="sr-only">
              Search medicines or conditions
            </label>
            <input
              ref={inputRef}
              id="care-medicine"
              name="q"
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              role="combobox"
              aria-autocomplete="list"
              aria-haspopup="listbox"
              aria-expanded={isDropdownMounted}
              aria-controls={isDropdownMounted ? listboxId : undefined}
              aria-activedescendant={
                isDropdownMounted && activeOption ? `${listboxId}-opt-${activeIndex}` : undefined
              }
              value={displayedValue}
              onFocus={() => setIsOpen(true)}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(-1);
                setIsOpen(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search meds"
              style={{ outline: "none" }}
              className="afyvia-field-control block h-10 min-h-10 w-full min-w-0 border-0 bg-transparent p-0 text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus-visible:outline-none sm:h-11 sm:min-h-11"
            />
          </div>

          <Link
            href="/medicines?photo=1"
            aria-label="Scan a medicine pack"
            title="Scan a medicine pack"
            className="afyvia-focus-ring afyvia-tactile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)] sm:h-11 sm:w-11"
          >
            <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>

          <button
            type="submit"
            aria-label="Search medicines"
            className="afyvia-focus-ring afyvia-tactile inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--brand-primary)] px-3.5 text-[13px] font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] transition-colors hover:bg-[var(--brand-primary-hover)] sm:h-11 sm:px-5 sm:text-sm"
          >
            <span>Search</span>
            <ArrowRight className="hidden h-4 w-4 shrink-0 sm:inline" aria-hidden="true" />
          </button>
        </form>

        {isDropdownMounted &&
          createPortal(
            <div
              ref={listboxRef}
              data-lenis-prevent
              style={{
                position: "fixed",
                top: dropdownPosition.top,
                left: dropdownPosition.left,
                width: dropdownPosition.width,
                maxHeight: dropdownPosition.maxHeight,
                overflowY: "auto",
                zIndex: 240,
              }}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-1.5 shadow-[var(--elev-3)]"
            >
              <ul
                id={listboxId}
                role="listbox"
                aria-label="Medicine and care suggestions"
                className="m-0 list-none space-y-0.5 p-0"
              >
                {suggestions.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  // Cap at 6 suggestions on mobile, 8 on desktop.
                  const visibilityClass = idx >= 6 ? "hidden sm:flex" : "flex";
                  return (
                    <li
                      key={item.id}
                      id={`${listboxId}-opt-${idx}`}
                      role="option"
                      aria-selected={isActive}
                      className={visibilityClass}
                    >
                      <Link
                        href={item.href}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          setIsOpen(false);
                          setActiveIndex(-1);
                        }}
                        className={`afyvia-focus-ring flex min-h-11 w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
                          isActive
                            ? "bg-[var(--brand-soft)]"
                            : "hover:bg-[var(--bg-surface-subtle)]"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                            <ScopeIcon scope={item.scope} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm leading-snug">
                              {renderSuggestionLabel(item.label, query)}
                            </span>
                            <span className="block truncate text-xs text-[var(--text-tertiary)]">
                              {item.subtitle}
                            </span>
                          </span>
                        </span>

                        <span className="flex shrink-0 items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${SCOPE_BADGE_CLASSES[item.scope]}`}
                          >
                            {item.scope}
                          </span>
                          {isActive && (
                            <CornerDownLeft
                              className="hidden h-3.5 w-3.5 text-[var(--brand-primary)] sm:inline"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <p className="sr-only" aria-live="polite">
                {suggestions.length} {suggestions.length === 1 ? "suggestion" : "suggestions"} available. Use up and down arrows to navigate.
              </p>
            </div>,
            document.body,
          )}
      </div>

      <div
        data-lenis-prevent-horizontal
        className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Quick care links"
      >
        {QUICK_INTENTS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="afyvia-focus-ring afyvia-tactile inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)] sm:min-h-9 sm:px-3.5"
            >
              <Icon
                className="h-3.5 w-3.5 shrink-0 text-[var(--accent-warm-icon)]"
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
