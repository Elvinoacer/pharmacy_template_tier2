"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  FileText,
  Loader2,
  MapPin,
  Pill,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { normalizeKenyaPhone } from "@/app/lib/phone";
import { FormSuccess, TextArea, TextInput } from "./FormField";
import { UploadFeedback } from "@/app/components/prescription/UploadFeedback";
import { refillStatusMeta } from "@/app/lib/types";

type RefillResult = {
  reference: string;
  trackingToken: string | null;
  duplicate: boolean;
};

export default function RefillForm({
  pharmacyName,
  pharmacySlug,
  initialMedicine = "",
  inventoryIds,
  uploadedPhoto,
}: {
  pharmacyName: string;
  pharmacySlug?: string;
  initialMedicine?: string;
  inventoryIds?: string[];
  uploadedPhoto?: string | null;
}) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [result, setResult] = useState<RefillResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [phone, setPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Pickup guard rails: can't choose a past date, and one-tap Today / Tomorrow / This week.
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }, []);
  const thisWeek = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  }, []);
  const [pickupDate, setPickupDate] = useState("");
  const pickupChip =
    pickupDate === today
      ? "today"
      : pickupDate === tomorrow
        ? "tomorrow"
        : pickupDate === thisWeek
          ? "this week"
          : null;

  const normalizedPhone = useMemo(() => normalizeKenyaPhone(phone), [phone]);
  const phoneInvalid = phoneTouched && phone.trim().length > 0 && !normalizedPhone.ok;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPhoneTouched(true);
    if (phone.trim() && !normalizedPhone.ok) {
      setErrorMessage("Enter a valid Kenyan mobile number like 0712 345 678.");
      setStatus("error");
      return;
    }
    setStatus("submitting");
    setErrorMessage("");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      const payload: Record<string, unknown> = {
        ...data,
        ...(normalizedPhone.ok ? { phone: normalizedPhone.mpesa } : {}),
        ...(inventoryIds?.length ? { inventoryIds } : pharmacySlug ? { pharmacySlug } : {}),
        ...(uploadedPhoto ? { prescriptionPhoto: uploadedPhoto } : {}),
      };
      const res = await fetch("/api/refill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        fields?: Record<string, string[]>;
        reference?: string;
        trackingToken?: string | null;
        duplicate?: boolean;
      };
      if (!res.ok) {
        throw new Error(
          body.error === "validation_failed"
            ? Object.values(body.fields || {}).flat()[0] || "Please check the form details and try again."
            : body.error || "Could not submit the medicine request.",
        );
      }
      setResult({
        reference: body.reference || "Medicine request",
        trackingToken: body.trackingToken ?? null,
        duplicate: Boolean(body.duplicate),
      });
      setStatus("success");
      setPhone("");
      setPhoneTouched(false);
      form.reset();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    const submittedMeta = refillStatusMeta("submitted");
    const trackingHref = result?.trackingToken
      ? `/refill/status?token=${encodeURIComponent(result.trackingToken)}`
      : null;
    return (
      <div className="space-y-4">
        <div className="flex justify-center">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${submittedMeta.color}`}>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Status: {submittedMeta.label}
          </span>
        </div>
        <FormSuccess
          title={result?.duplicate ? "Request already received" : "Medicine request sent"}
          message={`${result?.duplicate ? "We found the same recent request, so we did not create a duplicate. " : ""}Your request was sent securely to ${pharmacyName}. Reference: ${result?.reference || "—"}. Their team will review it and contact you about availability.`}
          actions={
            <>
              {trackingHref && <Link href={trackingHref} className="btn-primary min-h-12 px-5">Track this request</Link>}
              <Link href={pharmacySlug ? `/pharmacies/${pharmacySlug}` : "/medicines"} className="btn-ghost min-h-11 px-4">About the pharmacy</Link>
              <Link href={pharmacySlug ? `/p/${pharmacySlug}/delivery` : "/delivery"} className="btn-ghost min-h-11 px-4">Ask about delivery</Link>
            </>
          }
        />
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-6">
      <div className="flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-[var(--brand-on-primary)]">
          <Pill className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm font-bold text-[var(--text-primary)]">Supplied by {pharmacyName}</p>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-success-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-success)]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Connected by availability
            </span>
          </div>
          <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">Your request will go directly to this pharmacy.</p>
        </div>
      </div>

      <section>
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
            <UserRound className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Your details</h3>
            <p className="text-xs text-[var(--text-secondary)]">How the pharmacy can reach you.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Full name" id="fullName" required autoComplete="name" placeholder="Your full name" />
          <div className="min-w-0">
            <TextInput
              label="Phone number"
              id="phone"
              type="tel"
              inputMode="tel"
              required
              autoComplete="tel"
              placeholder="07XX XXX XXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onBlur={() => setPhoneTouched(true)}
              aria-invalid={phoneInvalid ? "true" : undefined}
              aria-describedby={phoneInvalid ? "refill-phone-error" : "refill-phone-hint"}
            />
            {phoneInvalid ? (
              <p id="refill-phone-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--status-danger)]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Enter a valid Kenyan mobile number (e.g. 0712 345 678).
              </p>
            ) : normalizedPhone.ok ? (
              <p id="refill-phone-hint" className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--status-success)]">
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Will use <span className="clinical-num font-semibold">{normalizedPhone.display}</span> ({normalizedPhone.e164}).
              </p>
            ) : (
              <p id="refill-phone-hint" className="mt-1.5 text-xs text-[var(--text-tertiary)]">
                Used for stock &amp; pickup confirmation only.
              </p>
            )}
          </div>
        </div>
        <div className="mt-4">
          <TextInput label="Email" id="email" type="email" autoComplete="email" placeholder="you@example.com (optional)" />
        </div>
      </section>

      <section className="border-t border-[var(--border-subtle)] pt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Medication</h3>
              <p className="text-xs text-[var(--text-secondary)]">Review the medicines you need.</p>
            </div>
          </div>
          {uploadedPhoto && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-success-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--status-success)]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Prescription photo attached
            </span>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextArea
            label="Medicine name(s)"
            id="medicine"
            required
            maxLength={1500}
            defaultValue={initialMedicine}
            readOnly={Boolean(inventoryIds?.length)}
            rows={3}
            placeholder="One medicine and strength per line"
          />
          <TextInput label="Prescription number" id="rxNumber" placeholder="Optional" />
        </div>
        {uploadedPhoto && (
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--status-success-soft)] p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={uploadedPhoto}
              alt="Prescription preview"
              className="h-12 w-12 shrink-0 rounded-lg border border-[var(--border-subtle)] object-cover"
            />
            <p className="text-xs text-[var(--text-primary)]">
              Your prescription photo will be sent to the pharmacist for verification.
            </p>
          </div>
        )}
      </section>

      <section className="border-t border-[var(--border-subtle)] pt-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Collection</h3>
            <p className="text-xs text-[var(--text-secondary)]">When would you like to collect it? Earliest is today.</p>
          </div>
        </div>
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Quick pickup choices">
          {([
            { value: today, label: "Today" },
            { value: tomorrow, label: "Tomorrow" },
            { value: thisWeek, label: "This week" },
          ] as const).map((chip) => (
            <button
              key={chip.value}
              type="button"
              onClick={() => setPickupDate(chip.value)}
              aria-pressed={pickupChip === chip.label.toLowerCase()}
              className={`min-h-9 rounded-full border px-3.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] sm:min-h-10 sm:px-4 ${
                pickupDate === chip.value
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                  : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
        <TextInput
          label="Preferred pickup date"
          id="pickupDate"
          type="date"
          required
          min={today}
          value={pickupDate}
          onChange={(e) => setPickupDate(e.target.value)}
        />
        <div className="mt-4">
          <TextArea label="Notes" id="notes" rows={3} placeholder="Anything the pharmacy should know? (optional)" />
        </div>
      </section>

      <div className="absolute left-[-9999px]" aria-hidden="true">
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {status === "error" && (
        <UploadFeedback
          feedback={{
            code: "request_failed",
            tone: "error",
            title: "We couldn’t send this request",
            message: `${errorMessage || "Something went wrong."} Try again, or contact the pharmacy so this doesn’t stop here.`,
            actions: [
              { id: "retry_submit", label: "Try sending again", variant: "primary" },
              {
                id: "pharmacy",
                label: "About this pharmacy",
                href: pharmacySlug ? `/pharmacies/${pharmacySlug}` : "/pharmacies",
                variant: "ghost",
              },
              { id: "browse", label: "Browse medicines", href: "/medicines", variant: "ghost" },
            ],
          }}
          onAction={(id) => {
            if (id === "retry_submit") formRef.current?.requestSubmit();
          }}
        />
      )}

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
        <div className="flex gap-3">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
          <p className="text-xs leading-5 text-[var(--text-secondary)]">
            Your details are sent to <span className="font-semibold text-[var(--text-primary)]">{pharmacyName}</span> for review under Kenya&apos;s Data Protection Act 2019. This request is not a prescription or clinical approval.
          </p>
        </div>
      </div>

      <button
        type="submit"
        className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] transition hover:bg-[var(--brand-primary-hover)] active:scale-[0.985] disabled:cursor-not-allowed disabled:border disabled:border-[var(--border-control)] disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)] sm:min-h-11"
        disabled={status === "submitting"}
      >
        {status === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending request…
          </>
        ) : (
          "Send medicine request"
        )}
      </button>
      <p className="text-center text-xs text-[var(--text-tertiary)]">You can change your selected pharmacy before submitting.</p>
    </form>
  );
}
