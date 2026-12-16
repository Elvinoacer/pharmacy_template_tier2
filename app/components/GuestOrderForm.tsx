"use client";

import { useActionState, useEffect, useState } from "react";
import TenantLink from "./TenantLink";
import Link from "next/link";
import {
  guestCreateOrderAction,
  searchGuestOtcAction,
  type GuestOrderState,
} from "@/app/actions/guest-order";
import { toast } from "@/app/components/Toaster";
import { MpesaPayButton } from "@/app/components/portal/MpesaPayButton";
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
  X,
} from "lucide-react";

type Med = { id: string; name: string; price: number; stockQty: number; slug: string };

const REASON_OPTIONS = [
  { value: "for known condition", label: "Known condition", hint: "I take this regularly" },
  { value: "recommended by pharmacist", label: "Pharmacist recommended", hint: "The pharmacy suggested it" },
  { value: "returning customer", label: "Refill / returning customer", hint: "I have ordered this here before" },
  { value: "self care", label: "Self-care for a symptom", hint: "Minor symptom I understand" },
  { value: "other", label: "Other", hint: "I will explain in the notes" },
] as const;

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
  const [showLoginNudge, setShowLoginNudge] = useState(!isLoggedIn);
  const [reason, setReason] = useState("");
  const [pickup, setPickup] = useState<"pickup" | "delivery">("pickup");

  const selected = catalog.find((m) => m.id === medicationId) || medications.find((m) => m.id === medicationId);
  const total = selected ? selected.price * quantity : 0;
  const maxQty = selected ? Math.max(1, Math.min(20, selected.stockQty || 1)) : 1;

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
        <div className="liquid-glass rounded-2xl border border-emerald-700/60 bg-emerald-500/10 p-6 text-center text-[var(--foreground)] dark:border-emerald-300/60">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-700/60 bg-emerald-700 text-white shadow-sm dark:border-emerald-300/60">
            <Check className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-[var(--foreground)]">Order reserved</h3>
          <p className="mt-2 text-sm text-[var(--muted)]">{state.success}</p>
          <p className="mt-3 font-mono text-sm font-bold text-emerald-800 dark:text-emerald-100">
            Ref: {state.orderId.slice(0, 8).toUpperCase()}
          </p>
          {state.total != null && (
            <p className="mt-1 text-sm font-semibold text-[var(--foreground)]">
              KES {state.total.toLocaleString()}
            </p>
          )}
        </div>

        {state.onlinePaymentsEnabled && <>
        {/* Pay now — no account needed; phone already on the order */}
        <div className="rounded-2xl border border-[var(--public-flow-ui-border)] bg-[var(--card)] p-5 text-[var(--foreground)] shadow-sm">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
            <Smartphone className="h-4 w-4 text-[var(--brand)]" />
            Pay with M-Pesa
          </h4>
          <p className="mt-1 text-xs text-[var(--muted)]">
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

        </>}

        {/* Soft account nudge — never blocks purchase */}
        {state.suggestAccount && (
          <div className="rounded-2xl border border-[var(--public-flow-ui-border)] bg-[var(--brand-soft)]/20 p-5 text-[var(--foreground)]">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
              <Bell className="h-4 w-4 text-[var(--brand)]" />
              Want dose reminders later?
            </h4>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Creating a free account is optional. It unlocks refill history, loyalty, and
              medication reminders — your reservation already stands without one.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/register" className="btn-primary !py-2 text-sm">
                Create free account
              </Link>
              <TenantLink href="/medicines" className="btn-ghost btn-ghost-sm">
                Browse more
              </TenantLink>
            </div>
          </div>
        )}

        {!state.suggestAccount && (
          <div className="flex flex-wrap justify-center gap-3">
            <TenantLink href="/medicines" className="btn-primary btn-primary-sm">
              Browse more
            </TenantLink>
            <Link href="/portal/orders" className="btn-ghost !py-2 text-sm">
              View my orders
            </Link>
          </div>
        )}
      </div>
    );
  }

  if (medications.length === 0) {
    return (
      <div className="rounded-xl border border-amber-700/60 bg-amber-500/10 px-4 py-4 text-sm text-amber-900 dark:border-amber-300/60 dark:text-amber-100">
        No OTC products are currently available with unreserved stock for online order. Please visit the pharmacy or call us.
      </div>
    );
  }

  // Card grid: fuzzy-ranked top matches; the selected card always stays visible.
  // Plain computation (no hook) — this sits after early returns, and the
  // ranking cost over a ≤40-row pool is trivial per keystroke.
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
    <form action={formAction} className="space-y-5 text-[var(--foreground)]">
      {pharmacyId ? <input type="hidden" name="pharmacyId" value={pharmacyId} /> : null}
      {pharmacySlug ? <input type="hidden" name="pharmacySlug" value={pharmacySlug} /> : null}
      {/* Soft login nudge — dismissible, never blocks checkout */}
      {showLoginNudge && !isLoggedIn && (
        <div className="relative rounded-xl border border-[var(--public-flow-ui-border)] bg-[var(--brand-soft)]/20 px-3 py-2.5 pr-9 text-sm text-[var(--foreground)]">
          <button
            type="button"
            onClick={() => setShowLoginNudge(false)}
            className="absolute right-2 top-2 rounded p-0.5 text-[var(--muted)] hover:bg-[var(--card-elev)]"
            aria-label="Dismiss"
          >
            <X className="h-3.5 w-3.5" />
          </button>
          <p className="text-xs leading-relaxed">
            <Bell className="mr-1 inline h-3.5 w-3.5 text-[var(--brand)]" />
            <span className="font-semibold">No account needed</span> to reserve.{" "}
            <Link href="/login?next=/order" className="font-semibold text-[var(--brand)] underline">
              Sign in
            </Link>{" "}
            only if you want dose reminders and order history — takes a few seconds.
          </p>
        </div>
      )}

      {state?.error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-700/60 bg-rose-500/10 px-3 py-2.5 text-sm text-rose-700 dark:border-rose-300/60 dark:text-rose-100">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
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
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Search products — brands and typos work (panadol, brufen…)"
              aria-label="Search products"
              className="input-premium pr-4"
            />
          </div>
        )}
        <input type="hidden" name="medicationId" value={medicationId} />
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Choose a product">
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
                className={`min-w-0 rounded-xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] ${
                  active
                    ? "border-[var(--brand)] bg-[var(--brand-soft)]/40 shadow-sm"
                    : "border-[var(--public-flow-ui-border)] bg-[var(--card-elev)] hover:border-[var(--brand)]"
                } ${out ? "cursor-not-allowed opacity-50" : ""}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="min-w-0 break-words text-sm font-semibold leading-5">{m.name}</span>
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      active ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-[var(--public-flow-ui-border)]"
                    }`}
                    aria-hidden
                  >
                    {active ? <Check className="h-3 w-3" /> : null}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2 text-xs text-[var(--muted)]">
                  <span className="font-bold text-[var(--foreground)]">KES {m.price.toLocaleString()}</span>
                  <span aria-hidden>·</span>
                  <span>{out ? "Out of stock" : m.stockQty <= 3 ? `Only ${m.stockQty} left` : "In stock"}</span>
                </div>
              </button>
            );
          })}
        </div>
        {productSearch.trim() && visibleProducts.length === 0 && (
          <p className="mt-2 rounded-xl border border-dashed border-[var(--public-flow-ui-border)] px-3 py-3 text-xs text-[var(--muted)]">
            Nothing matches “{productSearch.trim()}”. Try the generic name (e.g. paracetamol) or clear the search.
          </p>
        )}
      </fieldset>

      {/* ── Step 2: quantity + live total ────────────────────── */}
      <fieldset className="min-w-0">
        <legend className="label-premium">2 · How much? *</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--public-flow-ui-border)] bg-[var(--card-elev)] transition hover:border-[var(--brand)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                name="quantity"
                type="number"
                min={1}
                max={maxQty}
                value={quantity}
                onChange={(e) => {
                  const val = Number(e.target.value) || 1;
                  setQuantity(Math.max(1, Math.min(maxQty, val)));
                }}
                className="input-premium w-20 text-center font-bold"
                required
                disabled={!selected || selected.stockQty <= 0}
                aria-label="Quantity"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                disabled={quantity >= maxQty}
                aria-label="Increase quantity"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--public-flow-ui-border)] bg-[var(--card-elev)] transition hover:border-[var(--brand)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            {selected && selected.stockQty > 0 && selected.stockQty < 20 && (
              <p className="mt-1 text-[11px] text-[var(--muted)]">Maximum available: {selected.stockQty}</p>
            )}
          </div>
          <div className="flex flex-col justify-end rounded-xl border border-[var(--public-flow-ui-border)] bg-[var(--card-elev)] px-4 py-3" aria-live="polite">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
              {selected ? selected.name : "Select a product"}
            </p>
            <p className="mt-0.5 text-sm font-bold">
              {quantity} × KES {(selected?.price ?? 0).toLocaleString()}
            </p>
            <p className="mt-1 text-lg font-black text-[var(--brand)]">KES {total.toLocaleString()}</p>
          </div>
        </div>
      </fieldset>

      {/* ── Step 3: who is it for ───────────────────────────── */}
      <fieldset className="min-w-0">
        <legend className="label-premium">3 · Your details</legend>
        <div className="space-y-4">
          <div>
            <label htmlFor="guest-full-name" className="label-premium !text-xs">Full name *</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input id="guest-full-name" name="fullName" required className="input-premium !pl-10" placeholder="Jane Wanjiku" autoComplete="name" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="guest-phone" className="label-premium !text-xs">Phone (M-Pesa) *</label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  id="guest-phone"
                  name="phone"
                  type="tel"
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  className="input-premium !pl-10"
                  placeholder="07xx xxx xxx"
                />
              </div>
            </div>
            <div>
              <label htmlFor="guest-email" className="label-premium !text-xs">Email (optional)</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input id="guest-email" name="email" type="email" className="input-premium !pl-10" placeholder="you@email.com" autoComplete="email" />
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
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Pickup or delivery">
              <button
                type="button"
                role="radio"
                aria-checked={pickup === "pickup"}
                onClick={() => setPickup("pickup")}
                className={`flex min-h-11 items-center gap-2.5 rounded-xl border p-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] ${
                  pickup === "pickup"
                    ? "border-[var(--brand)] bg-[var(--brand-soft)]/40"
                    : "border-[var(--public-flow-ui-border)] bg-[var(--card-elev)] hover:border-[var(--brand)]"
                }`}
              >
                <Store className="h-4 w-4 text-[var(--brand)]" aria-hidden />
                Collect in store
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={pickup === "delivery"}
                onClick={() => setPickup("delivery")}
                className={`flex min-h-11 items-center gap-2.5 rounded-xl border p-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] ${
                  pickup === "delivery"
                    ? "border-[var(--brand)] bg-[var(--brand-soft)]/40"
                    : "border-[var(--public-flow-ui-border)] bg-[var(--card-elev)] hover:border-[var(--brand)]"
                }`}
              >
                <Bike className="h-4 w-4 text-[var(--brand)]" aria-hidden />
                Home delivery
                <span className="font-normal text-[var(--muted)]">(fee confirmed after)</span>
              </button>
            </div>
            {deliveryRadiusKm ? (
              <p className="mt-1 text-xs text-[var(--muted)]">
                Local delivery available within {deliveryRadiusKm} km.
              </p>
            ) : deliveryNotes ? (
              <p className="mt-1 text-xs text-[var(--muted)]">{deliveryNotes}</p>
            ) : null}
          </>
        ) : (
          <div>
            <input type="hidden" name="pickupPreference" value="pickup" />
            <div className="rounded-xl border border-[var(--public-flow-ui-border)] bg-[var(--card-elev)]/50 px-3 py-2.5 text-xs text-[var(--muted)]">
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
                className={`min-h-11 rounded-full border px-3.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] ${
                  active
                    ? "border-[var(--brand)] bg-[var(--brand)] text-white"
                    : "border-[var(--public-flow-ui-border)] bg-[var(--card-elev)] text-[var(--foreground)] hover:border-[var(--brand)] hover:bg-[var(--brand-tint)]"
                }`}
                title={option.hint}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-xs text-[var(--muted)]">
          Staff review this before dispatch so we know why the medicine is needed. Pick the closest — staff can ask more later.
        </p>
      </fieldset>

      <div>
        <label htmlFor="guest-notes" className="label-premium">Delivery / pickup notes (optional)</label>
        <textarea
          id="guest-notes"
          name="notes"
          rows={2}
          className="input-premium"
          placeholder={reason === "other" ? "Tell us briefly why you need it, plus any landmark or preferred time…" : "Landmark, preferred time, etc."}
        />
      </div>

      {onlinePaymentsEnabled && <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-[var(--public-flow-ui-border)] bg-[var(--card-elev)]/40 px-3 py-2.5 text-sm">
        <input
          type="checkbox"
          name="payNow"
          value="on"
          checked={payNow}
          onChange={(e) => setPayNow(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[var(--public-flow-ui-border)] text-[var(--brand)] focus:ring-[var(--brand)]"
        />
        <span>
          <span className="font-semibold text-[var(--foreground)]">Pay with M-Pesa after reserve</span>
          <span className="mt-0.5 block text-xs text-[var(--muted)]">
            We hold stock first, then open STK on your phone. Uncheck to pay at collection only.
          </span>
        </span>
      </label>}

      <p className="text-xs text-[var(--muted)]">
        No account required. Remote orders are <strong>reservations</strong> — staff dispatch when
        you collect or when the rider leaves. Counter sales can be auto-dispatched by the pharmacist.
      </p>

      <button
        type="submit"
        disabled={pending || !selected || selected.stockQty <= 0 || !reason}
        className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-100 disabled:saturate-50"
      >
        {pending ? (
          "Reserving…"
        ) : (
          <>
            <ShoppingBag className="h-4 w-4" />
            {onlinePaymentsEnabled && payNow ? "Reserve & pay" : "Reserve only"}
            {total > 0 ? ` — KES ${total.toLocaleString()}` : ""}
            <Send className="h-4 w-4 opacity-70" />
          </>
        )}
      </button>
    </form>
  );
}
