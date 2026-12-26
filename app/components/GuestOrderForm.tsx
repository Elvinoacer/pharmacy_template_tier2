"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import TenantLink from "./TenantLink";
import Link from "next/link";
import {
  guestCreateOrderAction,
  searchGuestOtcAction,
  type GuestOrderState,
} from "@/app/actions/guest-order";
import { toast } from "@/app/components/Toaster";
import { MpesaPayButton } from "@/app/components/portal/MpesaPayButton";
import { normalizeKenyaPhone } from "@/app/lib/phone";
import { rankCatalog } from "@/app/lib/search/catalog-search";
import {
  AlertCircle,
  Bike,
  Check,
  Mail,
  Minus,
  Phone,
  Plus,
  Send,
  ShoppingBag,
  Bell,
  Smartphone,
  Store,
  User,
} from "lucide-react";

type Med = { id: string; name: string; price: number; stockQty: number; slug: string };

const REASON_OPTIONS = [
  { value: "for known condition", label: "Known condition", hint: "I take this regularly" },
  { value: "recommended by pharmacist", label: "Pharmacist recommended", hint: "The pharmacy suggested it" },
  { value: "returning customer", label: "Refill / returning customer", hint: "I have ordered this here before" },
  { value: "self care", label: "Self-care for a symptom", hint: "Minor symptom I understand" },
  { value: "other", label: "Other", hint: "I will explain in the notes" },
] as const;

function buildOrderReturnPath({
  pharmacySlug,
  medicationId,
  slug,
}: {
  pharmacySlug?: string;
  medicationId?: string;
  slug?: string;
}): string {
  const params = new URLSearchParams();
  if (pharmacySlug) params.set("pharmacy", pharmacySlug);
  if (medicationId) params.set("medicationId", medicationId);
  if (slug) params.set("slug", slug);
  const qs = params.toString();
  return `/order${qs ? `?${qs}` : ""}`;
}

export function GuestOrderForm({
  medications,
  onlinePaymentsEnabled = false,
  defaultMedicationId,
  isLoggedIn = false,
  supportsDelivery = false,
  deliveryNotes,
  deliveryRadiusKm,
  pharmacyId,
  pharmacySlug,
}: {
  medications: Med[];
  onlinePaymentsEnabled?: boolean;
  defaultMedicationId?: string;
  isLoggedIn?: boolean;
  supportsDelivery?: boolean;
  deliveryNotes?: string | null;
  deliveryRadiusKm?: number | null;
  pharmacyId?: string;
  pharmacySlug?: string;
}) {
  const [state, formAction, pending] = useActionState(guestCreateOrderAction, {} as GuestOrderState);
  const [medicationId, setMedicationId] = useState(
    defaultMedicationId || medications[0]?.id || "",
  );
  const [productSearch, setProductSearch] = useState("");
  const [catalog, setCatalog] = useState(medications);
  const [quantity, setQuantity] = useState(1);
  const [payNow, setPayNow] = useState(onlinePaymentsEnabled);
  const [reason, setReason] = useState("");
  const [pickup, setPickup] = useState<"pickup" | "delivery">("pickup");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [lastState, setLastState] = useState<GuestOrderState>(state);

  // Sync echoed non-secret values when server action returns an error (React 19 render-time sync)
  if (state !== lastState) {
    setLastState(state);
    if (state?.error && state.values) {
      const v = state.values;
      if (v.fullName !== undefined) setFullName(v.fullName);
      if (v.phone !== undefined) setPhone(v.phone);
      if (v.email !== undefined) setEmail(v.email);
      if (v.notes !== undefined) setNotes(v.notes);
      if (v.medicationId) setMedicationId(v.medicationId);
      if (v.reason !== undefined) setReason(v.reason);
      if (v.pickupPreference === "pickup" || v.pickupPreference === "delivery") {
        setPickup(v.pickupPreference);
      }
      if (v.quantity) {
        const parsedQty = Number(v.quantity);
        if (Number.isFinite(parsedQty) && parsedQty >= 1) {
          setQuantity(Math.min(20, Math.round(parsedQty)));
        }
      }
      if (onlinePaymentsEnabled) {
        setPayNow(v.payNow === "true");
      }
    }
  }

  const normalizedPhone = useMemo(() => normalizeKenyaPhone(phone), [phone]);
  const phoneInvalid =
    (phoneTouched || state?.field === "phone") &&
    phone.trim().length > 0 &&
    !normalizedPhone.ok;

  const selected = catalog.find((m) => m.id === medicationId) || medications.find((m) => m.id === medicationId);
  const total = selected ? selected.price * quantity : 0;
  const maxQty = selected ? Math.max(1, Math.min(20, selected.stockQty || 1)) : 1;

  const returnPath = buildOrderReturnPath({
    pharmacySlug,
    medicationId: medicationId || defaultMedicationId,
    slug: selected?.slug,
  });
  const loginHref = `/login?next=${encodeURIComponent(returnPath)}`;
  const registerHref = `/register?next=${encodeURIComponent(returnPath)}`;

  useEffect(() => {
    setCatalog(medications);
  }, [medications]);

  const handleMedicationChange = (newId: string) => {
    setMedicationId(newId);
    const target = catalog.find((m) => m.id === newId) || medications.find((m) => m.id === newId);
    if (target) {
      const maxForTarget = Math.max(1, Math.min(20, target.stockQty));
      if (quantity > maxForTarget) {
        setQuantity(maxForTarget);
      }
    }
  };

  useEffect(() => {
    if (selected) {
      const maxAvailable = Math.max(1, Math.min(20, selected.stockQty));
      if (quantity > maxAvailable) {
        setQuantity(maxAvailable);
      }
    }
  }, [selected, quantity]);

  useEffect(() => {
    if (state?.success) toast.success(state.success);
    if (state?.error) toast.error(state.error);
  }, [state]);

  useEffect(() => {
    if (!pharmacyId) return;
    const timer = window.setTimeout(() => {
      void searchGuestOtcAction(pharmacyId, productSearch).then((rows) => {
        setCatalog((current) => {
          const selectedRow =
            medications.find((item) => item.id === medicationId) ||
            current.find((item) => item.id === medicationId);
          const next = [...rows];
          if (selectedRow && !next.some((item) => item.id === selectedRow.id)) {
            next.unshift(selectedRow);
          }
          return next;
        });
      }).catch(() => toast.error("Could not search medicines. Please try again."));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [pharmacyId, productSearch, medications, medicationId]);

  // ── Success: reservation + optional M-Pesa ──────────────────
  if (state?.success && state.orderId) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-[var(--status-success)] bg-[var(--status-success-soft)] p-6 text-center text-[var(--text-primary)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--status-success)] text-[var(--brand-on-primary)]">
            <Check className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">Order reserved</h3>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">{state.success}</p>
          <p className="clinical-num mt-3 text-sm font-bold text-[var(--status-success)]">
            Ref: {state.orderId.slice(0, 8).toUpperCase()}
          </p>
          {state.total != null && (
            <p className="clinical-num mt-1 text-sm font-semibold text-[var(--text-primary)]">
              KES {state.total.toLocaleString("en-KE")}
            </p>
          )}
        </div>

        {state.onlinePaymentsEnabled && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-[var(--text-primary)] shadow-[var(--elev-1)]">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Smartphone className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              Pay with M-Pesa
            </h4>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Optional — you can also pay when you collect. Stock is already held for you.
            </p>
            <div className="mt-3">
              <MpesaPayButton
                orderId={state.orderId}
                accessToken={state.accessToken}
                defaultPhone={state.phone || ""}
                guestMode
              />
            </div>
          </div>
        )}

        {state.suggestAccount && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-5 text-[var(--text-primary)]">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Bell className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              Want dose reminders later?
            </h4>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Creating a free account is optional. It unlocks refill history, loyalty, and
              medication reminders — your reservation already stands without one.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={registerHref} className="btn-primary min-h-11 px-5 text-sm">
                Create free account
              </Link>
              <TenantLink href="/medicines" className="btn-ghost min-h-11 px-5 text-sm">
                Browse more
              </TenantLink>
            </div>
          </div>
        )}

        {!state.suggestAccount && (
          <div className="flex flex-wrap justify-center gap-3">
            <TenantLink href="/medicines" className="btn-primary min-h-11 px-5 text-sm">
              Browse more
            </TenantLink>
            <Link href="/portal/orders" className="btn-ghost min-h-11 px-5 text-sm">
              View my orders
            </Link>
          </div>
        )}
      </div>
    );
  }

  if (medications.length === 0) {
    return (
      <div className="rounded-xl border border-[var(--status-warning)] bg-[var(--status-warning-soft)] px-4 py-4 text-sm text-[var(--text-primary)]">
        No OTC products are currently available with unreserved stock for online order. Please visit the pharmacy or call us.
      </div>
    );
  }

  const pool = pharmacyId ? catalog : medications;
  const queryTerm = productSearch.trim();
  let visibleProducts: Med[];
  if (queryTerm) {
    visibleProducts = rankCatalog(queryTerm, pool, (m) => ({ title: m.name }))
      .slice(0, 6)
      .map((entry) => entry.item);
    if (visibleProducts.length === 0) {
      visibleProducts = pool.filter((m) => m.stockQty > 0).slice(0, 6);
    }
  } else {
    visibleProducts = pool.filter((m) => m.stockQty > 0).slice(0, 6);
  }
  if (selected && selected.stockQty > 0 && !visibleProducts.some((m) => m.id === selected.id)) {
    visibleProducts = [selected, ...visibleProducts].slice(0, 7);
  }

  const poolSize = pharmacyId ? catalog.length : medications.length;
  const showProductSearch = poolSize > 6 || !!pharmacyId;

  return (
    <form action={formAction} className="space-y-6 text-[var(--text-primary)]">
      {pharmacyId ? <input type="hidden" name="pharmacyId" value={pharmacyId} /> : null}
      {pharmacySlug ? <input type="hidden" name="pharmacySlug" value={pharmacySlug} /> : null}

      {state?.error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm text-[var(--text-primary)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-danger)]" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      )}

      {/* ── Step 1: pick the product ─────────────────────────── */}
      <fieldset className="min-w-0">
        <legend className="label-premium">1 · What do you need? *</legend>
        {showProductSearch && (
          <div className="relative mb-3">
            <input
              type="search"
              inputMode="search"
              enterKeyHint="search"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Search products (e.g. paracetamol, ibuprofen…)"
              aria-label="Search products"
              className="input-premium min-h-12 text-base md:text-sm"
            />
          </div>
        )}
        <input type="hidden" name="medicationId" value={medicationId} />
        <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Choose a product">
          {visibleProducts.map((m) => {
            const active = m.id === medicationId;
            const out = m.stockQty <= 0;
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={out}
                onClick={() => handleMedicationChange(m.id)}
                className={`min-h-12 min-w-0 rounded-xl border p-3.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  active
                    ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] shadow-[var(--elev-1)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]"
                } ${out ? "cursor-not-allowed opacity-60" : ""}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="min-w-0 break-words text-sm font-semibold leading-5 text-[var(--text-primary)]">{m.name}</span>
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      active
                        ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                        : "border-[var(--border-control)]"
                    }`}
                    aria-hidden="true"
                  >
                    {active ? <Check className="h-3 w-3" /> : null}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span className="clinical-num font-bold text-[var(--text-primary)]">KES {m.price.toLocaleString("en-KE")}</span>
                  <span aria-hidden="true">·</span>
                  <span>{out ? "Out of stock" : m.stockQty <= 3 ? `Only ${m.stockQty} left` : "In stock"}</span>
                </div>
              </button>
            );
          })}
        </div>
        {productSearch.trim() && visibleProducts.length === 0 && (
          <p className="mt-2 rounded-xl border border-dashed border-[var(--border-control)] px-3.5 py-3 text-xs text-[var(--text-secondary)]">
            Nothing matches “{productSearch.trim()}”. Try the generic name (e.g. paracetamol) or clear the search.
          </p>
        )}
      </fieldset>

      {/* ── Step 2: quantity + live total ────────────────────── */}
      <fieldset className="min-w-0">
        <legend className="label-premium">2 · How much? *</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:border-[var(--brand-primary)] disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)]"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <input
                name="quantity"
                type="number"
                inputMode="numeric"
                min={1}
                max={maxQty}
                value={quantity}
                onChange={(e) => {
                  const val = Number(e.target.value) || 1;
                  setQuantity(Math.max(1, Math.min(maxQty, val)));
                }}
                className="input-premium clinical-num min-h-12 w-24 text-center text-base font-bold"
                required
                disabled={!selected || selected.stockQty <= 0}
                aria-label="Quantity"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                disabled={quantity >= maxQty}
                aria-label="Increase quantity"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:border-[var(--brand-primary)] disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {selected && selected.stockQty > 0 && selected.stockQty < 20 && (
              <p className="mt-1.5 text-xs text-[var(--text-tertiary)]">Maximum available: {selected.stockQty}</p>
            )}
          </div>
          <div className="flex flex-col justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3" aria-live="polite">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">
              {selected ? selected.name : "Select a product"}
            </p>
            <p className="clinical-num mt-0.5 text-sm font-medium text-[var(--text-secondary)]">
              {quantity} × KES {(selected?.price ?? 0).toLocaleString("en-KE")}
            </p>
            <p className="clinical-num mt-1 text-lg font-bold text-[var(--brand-primary)]">
              KES {total.toLocaleString("en-KE")}
            </p>
          </div>
        </div>
      </fieldset>

      {/* ── Step 3: who is it for ───────────────────────────── */}
      <fieldset className="min-w-0">
        <legend className="label-premium">3 · Your details</legend>
        <div className="space-y-4">
          <div>
            <label htmlFor="guest-full-name" className="label-premium">Full name *</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" aria-hidden="true" />
              <input
                id="guest-full-name"
                name="fullName"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                aria-invalid={state?.field === "fullName" ? "true" : undefined}
                className="input-premium min-h-12 pl-10 text-base md:text-sm"
                placeholder="Jane Wanjiku"
                autoComplete="name"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="guest-phone" className="label-premium">Phone (M-Pesa) *</label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" aria-hidden="true" />
                <input
                  id="guest-phone"
                  name="phone"
                  type="tel"
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onBlur={() => setPhoneTouched(true)}
                  aria-invalid={phoneInvalid ? "true" : undefined}
                  aria-describedby={phoneInvalid ? "guest-phone-error" : "guest-phone-hint"}
                  className="input-premium min-h-12 pl-10 text-base md:text-sm"
                  placeholder="07XX XXX XXX"
                />
              </div>
              {phoneInvalid ? (
                <p id="guest-phone-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--status-danger)]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Enter a valid Kenyan mobile number (e.g. 0712 345 678).
                </p>
              ) : normalizedPhone.ok ? (
                <p id="guest-phone-hint" className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--status-success)]">
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Will use <span className="clinical-num font-semibold">{normalizedPhone.display}</span> ({normalizedPhone.e164}).
                </p>
              ) : (
                <p id="guest-phone-hint" className="mt-1.5 text-xs text-[var(--text-tertiary)]">
                  For M-Pesa PIN prompt &amp; order updates — never shared for marketing.
                </p>
              )}
            </div>
            <div>
              <label htmlFor="guest-email" className="label-premium">Email (optional)</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" aria-hidden="true" />
                <input
                  id="guest-email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={state?.field === "email" ? "true" : undefined}
                  className="input-premium min-h-12 pl-10 text-base md:text-sm"
                  placeholder="you@email.com"
                  autoComplete="email"
                />
              </div>
            </div>
          </div>
        </div>
      </fieldset>

      {/* ── Step 4: pickup or delivery ───────────────────────── */}
      <fieldset className="min-w-0">
        <legend className="label-premium">4 · Collect or deliver?</legend>
        {supportsDelivery ? (
          <>
            <input type="hidden" name="pickupPreference" value={pickup} />
            <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Pickup or delivery">
              <button
                type="button"
                role="radio"
                aria-checked={pickup === "pickup"}
                onClick={() => setPickup("pickup")}
                className={`flex min-h-12 items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  pickup === "pickup"
                    ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--text-primary)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                }`}
              >
                <Store className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                Collect in store
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={pickup === "delivery"}
                onClick={() => setPickup("delivery")}
                className={`flex min-h-12 items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  pickup === "delivery"
                    ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--text-primary)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                }`}
              >
                <Bike className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                <span>
                  Home delivery{" "}
                  <span className="font-normal text-[var(--text-secondary)]">(fee confirmed after)</span>
                </span>
              </button>
            </div>
            {deliveryRadiusKm ? (
              <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                Local delivery available within {deliveryRadiusKm} km.
              </p>
            ) : deliveryNotes ? (
              <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{deliveryNotes}</p>
            ) : null}
          </>
        ) : (
          <div>
            <input type="hidden" name="pickupPreference" value="pickup" />
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-xs text-[var(--text-secondary)]">
              Collect in store (this pharmacy does not offer home delivery).
            </div>
          </div>
        )}
      </fieldset>

      {/* ── Step 5: reason (chips) ───────────────────────────── */}
      <fieldset className="min-w-0">
        <legend className="label-premium">5 · Why do you need it? *</legend>
        <input type="hidden" name="reason" value={reason} />
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Reason for this medication">
          {REASON_OPTIONS.map((option) => {
            const active = reason === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setReason(option.value)}
                className={`min-h-9 rounded-full border px-3.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] sm:min-h-10 sm:px-4 ${
                  active
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
                }`}
                title={option.hint}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-[var(--text-secondary)]">
          Staff review this before dispatch so we know why the medicine is needed. Pick the closest — staff can ask more later.
        </p>
      </fieldset>

      <div>
        <label htmlFor="guest-notes" className="label-premium">Delivery / pickup notes (optional)</label>
        <textarea
          id="guest-notes"
          name="notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          aria-invalid={state?.field === "notes" ? "true" : undefined}
          className="input-premium text-base md:text-sm"
          placeholder={
            reason === "other"
              ? "Tell us briefly why you need it, plus any landmark or preferred time…"
              : "Landmark, preferred time, etc."
          }
        />
      </div>

      {onlinePaymentsEnabled && (
        <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm">
          <input
            type="checkbox"
            name="payNow"
            value="on"
            checked={payNow}
            onChange={(e) => setPayNow(e.target.checked)}
            className="mt-0.5 h-5 w-5 rounded border-[var(--border-control)] accent-[var(--brand-primary)]"
          />
          <span>
            <span className="font-semibold text-[var(--text-primary)]">Pay with M-Pesa after reserve</span>
            <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">
              We hold stock first, then open STK on your phone. Uncheck to pay at collection only.
            </span>
          </span>
        </label>
      )}

      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
        No account required. Remote orders are <strong className="text-[var(--text-primary)]">reservations</strong> — staff dispatch when
        you collect or when the rider leaves. Counter sales can be auto-dispatched by the pharmacist.
      </p>

      <button
        type="submit"
        disabled={pending || !selected || selected.stockQty <= 0 || !reason}
        className="btn-primary min-h-[42px] w-full sm:min-h-11"
      >
        {pending ? (
          "Reserving…"
        ) : (
          <>
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>
              {onlinePaymentsEnabled && payNow ? "Reserve & pay" : "Reserve only"}
              {total > 0 ? (
                <span className="clinical-num"> — KES {total.toLocaleString("en-KE")}</span>
              ) : null}
            </span>
            <Send className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>

      {!isLoggedIn && (
        <p className="text-center text-xs text-[var(--text-tertiary)]">
          Already have an account?{" "}
          <Link href={loginHref} className="font-semibold text-[var(--brand-primary)] underline underline-offset-2">
            Sign in
          </Link>{" "}
          to save this order to your history.
        </p>
      )}
    </form>
  );
}
