"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Baby,
  Bandage,
  Brain,
  CheckCircle2,
  Clock3,
  Droplets,
  FileUp,
  Flower2,
  Loader2,
  MapPin,
  MessageCircle,
  MessageSquarePlus,
  Pill,
  Send,
  ShieldCheck,
  Smile,
  Stethoscope,
  Trash2,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { useTenantHref, useTenantSlug } from "../TenantLink";

const GUEST_KEY_STORAGE = "afyvia-feel-guest-key";

const FALLBACK_CATEGORIES = [
  { id: "headache", label: "Headache & Pain", description: "Headache, muscle tension, joint ache or fever." },
  { id: "cold_flu", label: "Cold, Flu & Cough", description: "Cough, congestion, sore throat or feeling feverish." },
  { id: "allergy", label: "Allergy & Hay Fever", description: "Sneezing, itchy or watery eyes and nasal allergies." },
  { id: "stomach", label: "Stomach & Digestion", description: "Heartburn, cramps, diarrhoea, nausea or digestive discomfort." },
  { id: "skin", label: "Skin, Rashes & Itch", description: "Rash, eczema, itch, insect bite or irritation." },
  { id: "first_aid", label: "Minor Cuts & Burns", description: "Superficial cuts, scrapes, minor burns or sprains." },
  { id: "oral", label: "Mouth & Dental", description: "Mouth ulcers, dry mouth, gum or dental discomfort." },
  { id: "women_baby", label: "Feminine & Baby Care", description: "Menstrual discomfort, thrush, colic or diaper rash." },
  { id: "other", label: "Something Else", description: "Describe what you are feeling in your own words." },
] as const;

const CATEGORY_SEARCH_QUERY: Record<string, string> = {
  headache: "paracetamol",
  cold_flu: "cough",
  allergy: "allergy",
  stomach: "antacid",
  skin: "hydrocortisone",
  first_aid: "antiseptic",
  oral: "mouthwash",
  women_baby: "ibuprofen",
};

const SYMPTOM_ICON_MAP: Record<string, { Icon: LucideIcon; badgeClass: string }> = {
  headache: { Icon: Brain, badgeClass: "bg-[var(--brand-soft)] text-[var(--brand-primary)]" },
  cold_flu: { Icon: Wind, badgeClass: "bg-[var(--status-info-soft)] text-[var(--status-info)]" },
  allergy: { Icon: Flower2, badgeClass: "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]" },
  stomach: { Icon: Stethoscope, badgeClass: "bg-[var(--status-success-soft)] text-[var(--status-success)]" },
  skin: { Icon: Droplets, badgeClass: "bg-[var(--status-info-soft)] text-[var(--status-info)]" },
  first_aid: { Icon: Bandage, badgeClass: "bg-[var(--status-warning-soft)] text-[var(--status-warning)]" },
  oral: { Icon: Smile, badgeClass: "bg-[var(--brand-soft)] text-[var(--brand-primary)]" },
  women_baby: { Icon: Baby, badgeClass: "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]" },
  other: { Icon: MessageSquarePlus, badgeClass: "bg-[var(--bg-surface-subtle)] text-[var(--text-primary)]" },
};

type Category = { id: string; label: string; description: string; starter?: string };
type Message = { id: string; role: string; content: string; createdAt: string };
type Session = {
  id: string;
  status: string;
  category: string | null;
  chiefComplaint: string | null;
  provisionalLabel: string | null;
  messages: Message[];
};
type SessionListItem = {
  id: string;
  status: string;
  category: string | null;
  chiefComplaint: string | null;
  provisionalLabel: string | null;
  lastMessageAt: string | null;
};

type SessionListResponse = {
  categories?: Category[];
  sessions?: SessionListItem[];
  historyUnavailable?: boolean;
  error?: string;
};

type SessionResponse = { session?: Session | null; error?: string };

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function guestKeyFromBrowser() {
  try {
    let key = localStorage.getItem(GUEST_KEY_STORAGE);
    if (!key) {
      key = `guest_${uid()}`;
      localStorage.setItem(GUEST_KEY_STORAGE, key);
    }
    return key;
  } catch {
    return `guest_${uid()}`;
  }
}

async function fetchJson<T>(url: string, init: RequestInit = {}, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...init,
      cache: "no-store",
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(init.headers || {}),
      },
    });
    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? ((await response.json()) as T & { error?: string })
      : ({ error: `Unexpected server response (${response.status})` } as T & { error?: string });
    if (!response.ok) {
      throw new Error(payload.error || `Request failed (${response.status})`);
    }
    return payload as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("The request took too long. Please try again.");
    }
    throw error;
  } finally {
    window.clearTimeout(timer);
  }
}

const STATUS_LABEL: Record<string, string> = {
  active: "In progress",
  monitoring: "Monitoring",
  escalated: "With pharmacist",
  resolved: "Resolved",
  closed: "Closed",
};

export default function HowDoYouFeelStableClient({
  mode = "public",
  pharmacySlug: initialPharmacySlug,
  pharmacies = [],
}: {
  mode?: "public" | "portal";
  pharmacySlug?: string | null;
  pharmacies?: { id: string; name: string; slug: string; address?: string }[];
}) {
  const contactHref = useTenantHref("/contact");
  const contextSlug = useTenantSlug();
  const [selectedPharmacySlug, setSelectedPharmacySlug] = useState<string | null>(
    initialPharmacySlug || contextSlug || null,
  );
  const activeSlug = selectedPharmacySlug || contextSlug || initialPharmacySlug || null;
  const [showEscalationModal, setShowEscalationModal] = useState(false);
  const [modalChoice, setModalChoice] = useState<string>(activeSlug || pharmacies[0]?.slug || "");

  const [guestKey, setGuestKey] = useState("");
  const [categories, setCategories] = useState<Category[]>([...FALLBACK_CATEGORIES]);
  const [pastSessions, setPastSessions] = useState<SessionListItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyUnavailable, setHistoryUnavailable] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const key = guestKeyFromBrowser();

    queueMicrotask(() => {
      if (!cancelled) setGuestKey(key);
    });

    const loadHistory = async () => {
      try {
        const qs = mode === "portal" ? "" : `?guestKey=${encodeURIComponent(key)}`;
        const data = await fetchJson<SessionListResponse>(`/api/feel/session${qs}`, {}, 6000);
        if (cancelled) return;
        if (data.categories?.length) setCategories(data.categories);
        setPastSessions(data.sessions || []);
        setHistoryUnavailable(Boolean(data.historyUnavailable));
      } catch {
        if (!cancelled) setHistoryUnavailable(true);
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    };

    void loadHistory();
    return () => {
      cancelled = true;
    };
  }, [mode]);

  useEffect(() => {
    if (!session?.messages.length) return;
    const timer = window.setTimeout(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [session?.messages.length]);

  const selectedCategory = useMemo(
    () => categories.find((category) => category.id === session?.category),
    [categories, session?.category],
  );

  async function startSession(categoryId: string) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const key = guestKey || guestKeyFromBrowser();
      if (!guestKey) setGuestKey(key);
      const data = await fetchJson<SessionResponse>(
        "/api/feel/session",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            guestKey: key,
            category: categoryId,
            pharmacySlug: activeSlug || undefined,
          }),
        },
        10000,
      );
      if (!data.session) throw new Error("The check-in could not be created.");
      setSession(data.session);
      setInput("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not start the check-in.");
    } finally {
      setBusy(false);
    }
  }

  async function openSession(id: string) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const key = guestKey || guestKeyFromBrowser();
      const data = await fetchJson<SessionResponse>(
        `/api/feel/session?id=${encodeURIComponent(id)}&guestKey=${encodeURIComponent(key)}`,
        {},
        8000,
      );
      if (!data.session) throw new Error("This check-in could not be loaded.");
      setSession(data.session);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load this check-in.");
    } finally {
      setBusy(false);
    }
  }

  async function sendMessage() {
    const text = input.trim();
    if (!session || !text || busy) return;
    setBusy(true);
    setError(null);
    setInput("");
    try {
      const key = guestKey || guestKeyFromBrowser();
      const data = await fetchJson<SessionResponse>(
        "/api/feel/chat",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: session.id, guestKey: key, content: text }),
        },
        20000,
      );
      if (!data.session) throw new Error("No reply was returned. Please try again.");
      setSession(data.session);
    } catch (cause) {
      setInput(text);
      setError(cause instanceof Error ? cause.message : "Could not send your message.");
    } finally {
      setBusy(false);
    }
  }

  async function escalate(explicitPharmacySlug?: string) {
    if (!session || busy) return;

    const targetSlug = explicitPharmacySlug || activeSlug;
    if (!targetSlug && pharmacies.length > 0) {
      setShowEscalationModal(true);
      return;
    }

    setBusy(true);
    setError(null);
    setShowEscalationModal(false);
    try {
      const key = guestKey || guestKeyFromBrowser();
      const data = await fetchJson<SessionResponse>(
        "/api/feel/escalate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: session.id,
            guestKey: key,
            reason: "user_requested_pharmacist",
            pharmacySlug: targetSlug || undefined,
          }),
        },
        10000,
      );
      if (data.session) {
        setSession(data.session);
        if (targetSlug) setSelectedPharmacySlug(targetSlug);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not connect to a pharmacist.");
    } finally {
      setBusy(false);
    }
  }

  function clearDeviceHistory() {
    try {
      localStorage.removeItem(GUEST_KEY_STORAGE);
      const freshKey = `guest_${uid()}`;
      localStorage.setItem(GUEST_KEY_STORAGE, freshKey);
      setGuestKey(freshKey);
    } catch {
      // ignore storage access errors
    }
    setPastSessions([]);
    setSession(null);
    setError(null);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  if (!session) {
    return (
      <div className="space-y-6 text-[var(--text-primary)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Guided self-care check-in
            </div>
            <h2
              className="mt-2.5 text-2xl font-medium tracking-tight text-[var(--text-primary)] sm:text-3xl"
              style={{ fontFamily: "var(--font-display), serif" }}
            >
              Choose what fits best
            </h2>
          </div>
          <Link
            href={contactHref}
            className="inline-flex min-h-10 w-auto items-center justify-center rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] sm:min-h-11 sm:px-4"
          >
            Talk to pharmacy
          </Link>
        </div>

        <div className="flex flex-col gap-2.5 rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4 sm:py-3">
          <div className="flex items-start gap-2.5 sm:items-center">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-danger)] sm:mt-0" aria-hidden="true" />
            <p className="leading-snug">
              <strong className="text-[var(--status-danger)]">Not a diagnosis.</strong>{" "}
              Seek urgent care for severe symptoms.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 pl-6 sm:pl-0">
            <a
              href="tel:999"
              className="clinical-num inline-flex min-h-8 items-center rounded-full border border-[var(--status-danger)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-bold text-[var(--status-danger)] transition hover:bg-[var(--status-danger-solid)] hover:text-white"
            >
              999
            </a>
            <a
              href="tel:112"
              className="clinical-num inline-flex min-h-8 items-center rounded-full border border-[var(--status-danger)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-bold text-[var(--status-danger)] transition hover:bg-[var(--status-danger-solid)] hover:text-white"
            >
              112
            </a>
            <a
              href="tel:0800723253"
              className="clinical-num inline-flex min-h-8 items-center rounded-full border border-[var(--status-danger)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-bold text-[var(--status-danger)] transition hover:bg-[var(--status-danger-solid)] hover:text-white"
            >
              0800 723 253
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3">
          {categories.map((category) => {
            const meta = SYMPTOM_ICON_MAP[category.id] ?? SYMPTOM_ICON_MAP.other;
            const SymptomIcon = meta.Icon;
            return (
              <button
                key={category.id}
                type="button"
                disabled={busy}
                onClick={() => void startSession(category.id)}
                className="group flex min-h-[112px] flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-left shadow-[var(--elev-1)] transition hover:-translate-y-0.5 hover:border-[var(--brand-primary)] hover:shadow-[var(--elev-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] disabled:cursor-wait disabled:opacity-70 sm:min-h-32 sm:p-5"
              >
                <div className={`mb-2.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-105 sm:mb-3.5 sm:h-10 sm:w-10 ${meta.badgeClass}`}>
                  <SymptomIcon className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold leading-snug text-[var(--text-primary)] sm:text-base">{category.label}</p>
                <p className="mt-1 line-clamp-2 text-xs leading-snug text-[var(--text-secondary)] sm:mt-1.5 sm:line-clamp-none sm:text-sm sm:leading-5">{category.description}</p>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Clock3 className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" /> Recent check-ins
            </p>
            <div className="flex items-center gap-2">
              {historyLoading && (
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> Loading history
                </span>
              )}
              {mode !== "portal" && pastSessions.length > 0 && (
                <button
                  type="button"
                  onClick={clearDeviceHistory}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--status-danger)]"
                  title="Remove check-in history from this browser (useful for shared devices)"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Clear device history
                </button>
              )}
            </div>
          </div>
          {!historyLoading && historyUnavailable && pastSessions.length === 0 && (
            <p className="mt-3 text-sm text-[var(--text-secondary)]">History is temporarily unavailable. You can still start a new check-in above.</p>
          )}
          {!historyLoading && !historyUnavailable && pastSessions.length === 0 && (
            <p className="mt-3 text-sm text-[var(--text-secondary)]">No previous check-ins on this device yet.</p>
          )}
          {pastSessions.length > 0 && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {pastSessions.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={busy}
                  onClick={() => void openSession(item.id)}
                  className="min-h-12 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-3 text-left transition hover:border-[var(--brand-primary)]"
                >
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">{item.provisionalLabel || item.chiefComplaint || item.category || "Check-in"}</p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{STATUS_LABEL[item.status] || item.status}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm text-[var(--text-primary)]">
            <p>{error}</p>
            <div className="mt-2.5 flex flex-wrap gap-3 text-xs font-semibold">
              <Link href="/medicines" className="text-[var(--brand-primary)] underline underline-offset-2">
                Browse medicines
              </Link>
              <Link href="/prescription" className="text-[var(--brand-primary)] underline underline-offset-2">
                Upload a prescription
              </Link>
              <Link href={activeSlug ? `/p/${activeSlug}` : "/pharmacies"} className="text-[var(--brand-primary)] underline underline-offset-2">
                Find a pharmacy
              </Link>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">Already know what you need?</span>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/medicines" className="inline-flex items-center gap-1 font-semibold text-[var(--brand-primary)] hover:underline">
              <Pill className="h-3.5 w-3.5" aria-hidden="true" /> Browse medicines
            </Link>
            <Link href="/prescription" className="inline-flex items-center gap-1 font-semibold text-[var(--brand-primary)] hover:underline">
              <FileUp className="h-3.5 w-3.5" aria-hidden="true" /> Upload prescription
            </Link>
            <Link href={activeSlug ? `/p/${activeSlug}` : "/pharmacies"} className="inline-flex items-center gap-1 font-semibold text-[var(--brand-primary)] hover:underline">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> Find a pharmacy
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const escalated = session.status === "escalated";
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
      <section className="flex min-h-[540px] max-h-[72dvh] flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">{selectedCategory?.label || "Symptom check-in"}</p>
            <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{session.provisionalLabel || session.chiefComplaint || "Tell us how you feel"}</p>
          </div>
          <div className="flex items-center gap-2">
            {mode !== "portal" && (
              <button
                type="button"
                onClick={clearDeviceHistory}
                className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--status-danger)] hover:text-[var(--status-danger)] sm:min-h-11"
                title="Clear check-in from this device"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => { setSession(null); setError(null); }}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] sm:min-h-11"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> New
            </button>
          </div>
        </header>

        {escalated && (
          <div className="flex gap-2.5 border-b border-[var(--status-warning)] bg-[var(--status-warning-soft)] px-4 py-3 text-sm text-[var(--text-primary)]">
            <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
            <span>A pharmacist has been notified. You can keep adding details while you wait.</span>
          </div>
        )}

        <div ref={listRef} role="log" aria-live="polite" data-lenis-prevent className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-[var(--bg-surface-subtle)] px-4 py-4 sm:px-5">
          {session.messages.map((message) => {
            const isUser = message.role === "user";
            const isStaff = message.role === "staff";
            return (
              <div key={message.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[82%] ${
                    isUser
                      ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                      : isStaff
                        ? "border border-[var(--status-warning)] bg-[var(--status-warning-soft)] text-[var(--text-primary)]"
                        : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  }`}
                >
                  {isStaff && (
                    <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[var(--status-warning)]">Pharmacist</p>
                  )}
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            );
          })}
          {busy && (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-secondary)]">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Working…
            </div>
          )}
        </div>

        <form onSubmit={onSubmit} className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-4">
          {error && (
            <div role="alert" className="mb-2.5 rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
              {error}
            </div>
          )}
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              disabled={busy || session.status === "closed"}
              placeholder={escalated ? "Add details for the pharmacist…" : "Describe how you feel…"}
              aria-label={escalated ? "Add details for the pharmacist" : "Describe how you feel"}
              className="max-h-32 min-h-11 flex-1 resize-none rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-soft)] disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)] md:text-sm"
            />
            <button
              type="submit"
              disabled={busy || !input.trim() || session.status === "closed"}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] disabled:cursor-not-allowed disabled:border disabled:border-[var(--border-control)] disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)]"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </section>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)]">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">Current status</p>
          <p className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <CheckCircle2 className="h-4 w-4 text-[var(--status-success)]" aria-hidden="true" />
            {STATUS_LABEL[session.status] || session.status}
          </p>
          {!escalated && session.status !== "closed" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void escalate()}
              className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[var(--status-warning)] bg-[var(--status-warning-soft)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition hover:opacity-90 disabled:opacity-60 sm:min-h-11"
            >
              <Stethoscope className="h-4 w-4 text-[var(--status-warning)]" aria-hidden="true" /> Talk to a pharmacist
            </button>
          )}
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--text-secondary)] shadow-[var(--elev-1)]">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">Next steps</p>
          <p className="mt-1.5 text-xs leading-5">
            Ready to compare stock or share a script? Jump straight in with your topic prefilled.
          </p>
          {(() => {
            const q =
              (session.category && CATEGORY_SEARCH_QUERY[session.category]) ||
              session.provisionalLabel ||
              session.chiefComplaint ||
              "";
            const medsHref = q ? `/medicines?q=${encodeURIComponent(q)}` : "/medicines";
            const rxHref = q ? `/prescription?q=${encodeURIComponent(q)}` : "/prescription";
            const pharmacyHref = activeSlug ? `/p/${activeSlug}` : "/pharmacies";
            return (
              <div className="mt-3 flex flex-col gap-2">
                <Link
                  href={medsHref}
                  className="inline-flex min-h-10 items-center justify-between gap-2 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Pill className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span className="truncate">{q ? `Medicines for ${q}` : "Browse medicines"}</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-tertiary)]" aria-hidden="true" />
                </Link>
                <Link
                  href={rxHref}
                  className="inline-flex min-h-10 items-center justify-between gap-2 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
                >
                  <span className="inline-flex items-center gap-2">
                    <FileUp className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    Upload a prescription
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-tertiary)]" aria-hidden="true" />
                </Link>
                <Link
                  href={pharmacyHref}
                  className="inline-flex min-h-10 items-center justify-between gap-2 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
                >
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    {activeSlug ? "Visit pharmacy" : "Find a pharmacy"}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-tertiary)]" aria-hidden="true" />
                </Link>
              </div>
            );
          })()}
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--text-secondary)] shadow-[var(--elev-1)]">
          <p className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
            <MessageCircle className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" /> How this works
          </p>
          <p className="mt-2 leading-6">Answer one question at a time. The assistant keeps the conversation focused and can escalate it to the pharmacy team.</p>
        </div>
        <div className="rounded-2xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] p-4 text-xs text-[var(--text-primary)]">
          <p className="font-bold text-[var(--status-danger)]">Emergency?</p>
          <p className="mt-1 leading-5">
            Call <a href="tel:999" className="font-bold text-[var(--status-danger)] underline">999</a> /{" "}
            <a href="tel:112" className="font-bold text-[var(--status-danger)] underline">112</a> · Poison Info:{" "}
            <a href="tel:0800723253" className="font-bold text-[var(--status-danger)] underline">0800 723 253</a>.
          </p>
        </div>
      </aside>

      {showEscalationModal && (
        <div
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-labelledby="escalate-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-overlay)] p-4"
        >
          <div
            data-lenis-prevent
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-5 shadow-[var(--elev-3)] sm:p-6"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--status-warning-soft)] text-[var(--status-warning)]">
                <Stethoscope className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 id="escalate-modal-title" className="text-base font-semibold text-[var(--text-primary)]">Choose pharmacy branch</h3>
                <p className="text-xs text-[var(--text-secondary)]">Select which pharmacy team will review your case.</p>
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="escalate-pharmacy-select" className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                Available branches
              </label>
              <select
                id="escalate-pharmacy-select"
                value={modalChoice}
                onChange={(e) => setModalChoice(e.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-base text-[var(--text-primary)] outline-none focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-soft)] md:text-sm"
              >
                {pharmacies.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name} {p.address ? `(${p.address})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowEscalationModal(false)}
                className="min-h-10 w-auto rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] sm:min-h-11"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy || !modalChoice}
                onClick={() => void escalate(modalChoice)}
                className="min-h-10 w-auto rounded-xl bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-60 sm:min-h-11"
              >
                Connect with pharmacist
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
