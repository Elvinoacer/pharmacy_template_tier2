"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AlertCircle, Check } from "lucide-react";
import TenantLink, { useTenantSlug } from "./TenantLink";
import { FormSuccess, TextArea, TextInput } from "./FormField";
import { normalizeKenyaPhone } from "@/app/lib/phone";

export default function DeliveryForm({
  pharmacySlug: pharmacySlugProp,
}: { pharmacySlug?: string } = {}) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [area, setArea] = useState("");
  const [message, setMessage] = useState("");
  const tenantSlug = useTenantSlug();
  const pharmacySlug = pharmacySlugProp || tenantSlug || undefined;

  const phoneNormalized = useMemo(() => normalizeKenyaPhone(phone), [phone]);
  const phoneError =
    phoneTouched && phone.trim().length > 0 && !phoneNormalized.ok
      ? "Enter a valid Kenyan mobile number like 0712 345 678."
      : null;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    if (!phoneNormalized.ok) {
      setPhoneTouched(true);
      setStatus("error");
      setErrorMessage("Enter a valid Kenyan mobile number like 0712 345 678.");
      return;
    }

    setStatus("submitting");

    try {
      const res = await fetch("/api/delivery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          name: name.trim(),
          phone: phoneNormalized.e164,
          area: area.trim(),
          message: message.trim(),
          ...(pharmacySlug ? { pharmacySlug } : {}),
        }),
      });
      if (!res.ok) {
        const errPayload = await res.json().catch(() => null);
        throw new Error(errPayload?.error || "Failed");
      }
      setStatus("success");
      setName("");
      setPhone("");
      setPhoneTouched(false);
      setArea("");
      setMessage("");
      form.reset();
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error && err.message !== "Failed" ? err.message : null,
      );
    }
  }

  if (status === "success") {
    return (
      <FormSuccess
        title="Delivery enquiry sent"
        message="Thanks — we will confirm whether your area is within our delivery zones and follow up shortly with options and timing."
        actions={
          <>
            <TenantLink
              href="/medicines"
              className="btn-primary min-h-12 w-full justify-center text-sm sm:w-auto"
            >
              Browse medicines
            </TenantLink>
            <TenantLink
              href="/pharmacies"
              className="btn-ghost min-h-12 w-full justify-center text-sm sm:w-auto"
            >
              Find a pharmacy
            </TenantLink>
          </>
        }
      />
    );
  }

  return (
    <form onSubmit={onSubmit} className="min-w-0 space-y-4" noValidate={false}>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <TextInput
          label="Name"
          id="name"
          required
          autoComplete="name"
          placeholder="Your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="min-w-0">
          <TextInput
            label="Phone"
            id="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            placeholder="0712 345 678"
            value={phone}
            aria-invalid={Boolean(phoneError) || undefined}
            aria-describedby="delivery-phone-hint"
            onChange={(e) => setPhone(e.target.value)}
            onBlur={() => setPhoneTouched(true)}
          />
          {phoneNormalized.ok ? (
            <p
              id="delivery-phone-hint"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--status-success)]"
              aria-live="polite"
            >
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Formatted as {phoneNormalized.e164}</span>
            </p>
          ) : phoneError ? (
            <p
              id="delivery-phone-hint"
              role="alert"
              className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[var(--status-danger)]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{phoneError}</span>
            </p>
          ) : (
            <p id="delivery-phone-hint" className="mt-1 text-xs text-[var(--text-tertiary)]">
              For rider coordination and delivery confirmation updates.
            </p>
          )}
        </div>
      </div>
      <TextInput
        label="Delivery area / neighbourhood"
        id="area"
        required
        autoComplete="street-address"
        placeholder="e.g. Westlands, Kasarani, Kilimani"
        value={area}
        onChange={(e) => setArea(e.target.value)}
      />
      <TextArea
        label="Message"
        id="message"
        required
        rows={4}
        placeholder="Tell us what you need and when you would prefer delivery."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <div className="absolute left-[-9999px]" aria-hidden="true">
        <input id="fax" name="fax" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {status === "error" && (
        <p
          className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--status-danger)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm leading-relaxed text-[var(--status-danger)]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage || "Something went wrong. Please try again or call the pharmacy directly."}</span>
        </p>
      )}
      <button
        type="submit"
        className="btn-primary min-h-12 w-full justify-center sm:w-auto"
        disabled={status === "submitting"}
      >
        {status === "submitting" ? "Sending…" : "Send delivery enquiry"}
      </button>
      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
        Sending an enquiry does not place an order. The pharmacy will confirm
        availability, delivery coverage, cost, and timing first.
      </p>
    </form>
  );
}
