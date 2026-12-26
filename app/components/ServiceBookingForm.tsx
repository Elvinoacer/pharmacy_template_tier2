"use client";

import { useActionState, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  bookServiceAction,
  type ServiceBookingState,
} from "@/app/actions/service-booking";
import { toast } from "@/app/components/Toaster";
import { MpesaPayButton } from "@/app/components/portal/MpesaPayButton";
import { normalizeKenyaPhone } from "@/app/lib/phone";
import {
  AlertCircle,
  Bell,
  Calendar,
  Check,
  Clock,
  Loader2,
  Phone,
  Send,
  Smartphone,
  User,
  Mail,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { isPushSupported, requestFcmToken } from "@/app/lib/firebase/client";

import type { PaymentPolicy } from "@/app/lib/service-payment-policy";

type Props = {
  serviceId: string;
  serviceTitle: string;
  paymentPolicy: PaymentPolicy;
  price: number | null;
  defaultName?: string;
  defaultPhone?: string;
  defaultEmail?: string;
};

const labelClass =
  "mb-1.5 flex min-w-0 flex-wrap items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]";
const fieldClass =
  "w-full min-w-0 min-h-12 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-soft)] disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)] md:text-sm";

export function ServiceBookingForm({
  serviceId,
  serviceTitle,
  price,
  paymentPolicy,
  defaultName = "",
  defaultPhone = "",
  defaultEmail = "",
}: Props) {
  const fieldPrefix = useId();
  const [state, formAction, pending] = useActionState(
    bookServiceAction,
    {} as ServiceBookingState,
  );
  const [fullName, setFullName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [email, setEmail] = useState(defaultEmail);
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [notes, setNotes] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [lastState, setLastState] = useState<ServiceBookingState>(state);
  const [pushToken, setPushToken] = useState("");
  const [pushStatus, setPushStatus] = useState<
    "idle" | "requesting" | "on" | "denied" | "unsupported"
  >("idle");
  const askedRef = useRef(false);
  const prefilledRef = useRef(false);
  const requiresPayment = paymentPolicy === "ONLINE_REQUIRED";

  // Sync echoed non-secret values when server action returns an error
  if (state !== lastState) {
    setLastState(state);
    if (state?.error && state.values) {
      const v = state.values;
      if (v.fullName !== undefined) setFullName(v.fullName);
      if (v.phone !== undefined) setPhone(v.phone);
      if (v.email !== undefined) setEmail(v.email);
      if (v.preferredDate !== undefined) setPreferredDate(v.preferredDate);
      if (v.preferredTime !== undefined) setPreferredTime(v.preferredTime);
      if (v.notes !== undefined) setNotes(v.notes);
    }
  }

  // Safely read ?name= and ?service= URL prefills on client mount without overwriting defaults
  useEffect(() => {
    if (prefilledRef.current) return;
    prefilledRef.current = true;
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const nameParam = params.get("name")?.trim();
    const serviceParam = params.get("service")?.trim();
    if (!nameParam && !serviceParam) return;
    queueMicrotask(() => {
      if (nameParam && !defaultName) {
        setFullName((current) => current || nameParam.slice(0, 120));
      }
      if (
        serviceParam &&
        serviceParam.toLowerCase() !== serviceTitle.toLowerCase()
      ) {
        setNotes((current) =>
          current ? current : `Enquiry regarding: ${serviceParam.slice(0, 120)}`,
        );
      }
    });
  }, [defaultName, serviceTitle]);

  const normalizedPhone = useMemo(() => normalizeKenyaPhone(phone), [phone]);
  const phoneInvalid =
    (phoneTouched || state?.field === "phone") &&
    phone.trim().length > 0 &&
    !normalizedPhone.ok;

  useEffect(() => {
    if (state?.success) toast.success(state.success);
    if (state?.error) toast.error(state.error);
  }, [state]);

  useEffect(() => {
    if (askedRef.current) return;
    askedRef.current = true;

    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      if (cancelled) return;
      if (!isPushSupported()) {
        setPushStatus("unsupported");
        return;
      }
      if (Notification.permission !== "granted") return;

      setPushStatus("requesting");
      void requestFcmToken()
        .then((token) => {
          if (cancelled) return;
          if (token) {
            setPushToken(token);
            setPushStatus("on");
          } else {
            setPushStatus("idle");
          }
        })
        .catch(() => {
          if (!cancelled) setPushStatus("idle");
        });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, []);

  async function enablePush() {
    if (!isPushSupported()) {
      setPushStatus("unsupported");
      return;
    }
    setPushStatus("requesting");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setPushStatus("denied");
        return;
      }
      const token = await requestFcmToken();
      if (token) {
        setPushToken(token);
        setPushStatus("on");
        toast.success("You’ll get a notification when your booking updates.");
      } else {
        setPushStatus("idle");
      }
    } catch {
      setPushStatus("idle");
    }
  }

  if (state?.success && state.bookingId) {
    return (
      <div className="min-w-0 space-y-4">
        <div
          className={`rounded-2xl border p-5 text-center sm:p-6 ${
            state.requiresPayment
              ? "border-[var(--status-warning)] bg-[var(--status-warning-soft)]"
              : "border-[var(--status-success)] bg-[var(--status-success-soft)]"
          }`}
        >
          <div
            className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full text-[var(--brand-on-primary)] ${
              state.requiresPayment ? "bg-[var(--status-warning)]" : "bg-[var(--status-success)]"
            }`}
          >
            {state.requiresPayment ? (
              <Smartphone className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Check className="h-6 w-6" aria-hidden="true" />
            )}
          </div>
          <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
            {state.requiresPayment ? "Almost there — pay to confirm" : "Booking received"}
          </h3>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{state.success}</p>
          <p className="clinical-num mt-3 break-all text-sm font-bold text-[var(--brand-primary)]">
            Ref: {state.bookingId.slice(0, 8).toUpperCase()}
          </p>
          {state.amount != null && state.amount > 0 && (
            <p className="clinical-num mt-1 text-sm font-semibold text-[var(--text-primary)]">
              KES {state.amount.toLocaleString("en-KE")}
            </p>
          )}
        </div>

        {state.requiresPayment && state.orderId && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              Confirm with M-Pesa
            </h4>
            <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
              Complete payment to confirm your requested visit. Use the same phone you entered on the form.
            </p>
            <div className="mt-3 min-w-0">
              <MpesaPayButton
                orderId={state.orderId}
                accessToken={state.accessToken}
                defaultPhone={state.phone || defaultPhone}
                guestMode
              />
            </div>
          </div>
        )}

        {!state.requiresPayment && (
          <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 text-sm leading-6 text-[var(--text-secondary)]">
            {state.isPayableAfter ? "Payment is due at your visit. " : "No online payment is required. "}
            Our team will contact you on{" "}
            <strong className="break-words text-[var(--text-primary)]">{state.phone || defaultPhone}</strong> to finalise timing.
          </p>
        )}

        {pushStatus === "on" ? (
          <p className="flex items-center justify-center gap-1.5 text-xs text-[var(--brand-primary)]">
            <Bell className="h-3.5 w-3.5" aria-hidden="true" /> Push updates enabled for this booking
          </p>
        ) : pushStatus !== "unsupported" && pushStatus !== "denied" ? (
          <button
            type="button"
            onClick={enablePush}
            className="mx-auto flex min-h-11 items-center gap-1.5 px-3 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
          >
            <Bell className="h-3.5 w-3.5" aria-hidden="true" /> Enable push updates
          </button>
        ) : null}
      </div>
    );
  }

  if (paymentPolicy === "UNAVAILABLE") {
    return (
      <p role="status" className="rounded-xl border border-[var(--status-warning)] bg-[var(--status-warning-soft)] p-4 text-sm leading-6 text-[var(--text-primary)]">
        This service requires online payment, which is currently unavailable. Please contact the pharmacy to arrange your visit.
      </p>
    );
  }

  return (
    <form action={formAction} className="min-w-0 space-y-4">
      <input type="hidden" name="serviceId" value={serviceId} />
      <input type="hidden" name="pushToken" value={pushToken} />

      <div className="min-w-0">
        <label htmlFor={`${fieldPrefix}-name`} className={labelClass}>
          <User className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" /> Full name *
        </label>
        <input
          id={`${fieldPrefix}-name`}
          name="fullName"
          required
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          aria-invalid={state?.field === "fullName" ? "true" : undefined}
          placeholder="Jane Wanjiku"
          className={fieldClass}
        />
      </div>

      <div className="min-w-0">
        <label htmlFor={`${fieldPrefix}-phone`} className={labelClass}>
          <Phone className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" /> Phone *{" "}
          <span className="text-xs font-normal text-[var(--text-secondary)]">(required for confirmation)</span>
        </label>
        <input
          id={`${fieldPrefix}-phone`}
          name="phone"
          type="tel"
          inputMode="tel"
          required
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          onBlur={() => setPhoneTouched(true)}
          aria-invalid={phoneInvalid ? "true" : undefined}
          aria-describedby={phoneInvalid ? `${fieldPrefix}-phone-error` : `${fieldPrefix}-phone-hint`}
          placeholder="07XX XXX XXX"
          className={`${fieldClass} ${phoneInvalid ? "border-[var(--status-danger)] focus:border-[var(--status-danger)] focus:ring-[var(--status-danger-soft)]" : ""}`}
        />
        {phoneInvalid ? (
          <p id={`${fieldPrefix}-phone-error`} className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--status-danger)]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Enter a valid Kenyan mobile number (e.g. 0712 345 678).
          </p>
        ) : normalizedPhone.ok ? (
          <p id={`${fieldPrefix}-phone-hint`} className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--status-success)]">
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Will use <span className="clinical-num font-semibold">{normalizedPhone.display}</span> ({normalizedPhone.e164}).{" "}
            <span className="text-[var(--text-tertiary)]">
              {requiresPayment ? "For M-Pesa confirmation only." : "For visit updates only."}
            </span>
          </p>
        ) : (
          <p id={`${fieldPrefix}-phone-hint`} className="mt-1.5 text-xs leading-4 text-[var(--text-secondary)]">
            {requiresPayment
              ? "We’ll STK-push M-Pesa to this number to confirm your booking. Never shared for marketing."
              : "We’ll call or WhatsApp this number about your visit. Never shared for marketing."}
          </p>
        )}
      </div>

      <div className="min-w-0">
        <label htmlFor={`${fieldPrefix}-email`} className={labelClass}>
          <Mail className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" /> Email{" "}
          <span className="text-xs font-normal text-[var(--text-secondary)]">(optional)</span>
        </label>
        <input
          id={`${fieldPrefix}-email`}
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={state?.field === "email" ? "true" : undefined}
          placeholder="you@example.com"
          className={fieldClass}
        />
      </div>

      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor={`${fieldPrefix}-date`} className={labelClass}>
            <Calendar className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" /> Preferred date{" "}
            <span className="text-xs font-normal text-[var(--text-secondary)]">(optional)</span>
          </label>
          <input
            id={`${fieldPrefix}-date`}
            name="preferredDate"
            type="date"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className={fieldClass}
          />
        </div>
        <div className="min-w-0">
          <label htmlFor={`${fieldPrefix}-time`} className={labelClass}>
            <Clock className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" /> Preferred time{" "}
            <span className="text-xs font-normal text-[var(--text-secondary)]">(optional)</span>
          </label>
          <input
            id={`${fieldPrefix}-time`}
            name="preferredTime"
            type="text"
            value={preferredTime}
            onChange={(e) => setPreferredTime(e.target.value)}
            placeholder="e.g. Morning, 2pm"
            className={fieldClass}
          />
        </div>
      </div>

      <div className="min-w-0">
        <label htmlFor={`${fieldPrefix}-notes`} className={labelClass}>
          <MessageSquare className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" /> Notes{" "}
          <span className="text-xs font-normal text-[var(--text-secondary)]">(optional)</span>
        </label>
        <textarea
          id={`${fieldPrefix}-notes`}
          name="notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything we should know before your visit…"
          className={`${fieldClass} resize-y`}
        />
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm text-[var(--text-secondary)]">
        {price != null && price > 0 ? (
          <>
            <span className="clinical-num font-bold text-[var(--text-primary)]">KES {price.toLocaleString("en-KE")}</span>
            <span className="ml-1.5 text-xs leading-5">
              — {requiresPayment ? `payment confirms your ${serviceTitle} booking` : "pay at your visit; the pharmacy will confirm timing"}
            </span>
          </>
        ) : (
          <>No fixed fee listed — book freely and settle any charges in person if needed.</>
        )}
      </div>

      {pushStatus !== "on" && pushStatus !== "unsupported" && (
        <button
          type="button"
          onClick={enablePush}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--brand-primary)] transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {pushStatus === "requesting"
            ? "Enabling notifications…"
            : pushStatus === "denied"
              ? "Notifications blocked in browser settings"
              : "Enable push updates for this booking"}
        </button>
      )}
      {pushStatus === "on" && (
        <p className="flex items-center gap-1.5 text-xs leading-5 text-[var(--brand-primary)]">
          <Bell className="h-3.5 w-3.5" aria-hidden="true" /> Push updates on — we’ll notify you about this booking
        </p>
      )}

      {state?.error && (
        <p className="rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm leading-5 text-[var(--text-primary)]" role="alert">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn-primary min-h-[42px] w-full sm:min-h-11"
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="h-4 w-4" aria-hidden="true" />
        )}
        {requiresPayment ? "Request & pay to confirm" : "Submit booking"}
      </button>
    </form>
  );
}
