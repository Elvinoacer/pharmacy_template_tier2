"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AlertCircle, Check } from "lucide-react";
import TenantLink from "./TenantLink";
import { FormSuccess, SelectInput, TextArea, TextInput } from "./FormField";
import { normalizeKenyaPhone } from "@/app/lib/phone";

export default function ContactForm({
  pharmacySlug,
  pharmacies = [],
}: {
  pharmacySlug?: string;
  pharmacies?: { slug: string; name: string; address?: string }[];
} = {}) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    pharmacySlug || (pharmacies[0]?.slug ?? ""),
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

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
    const targetSlug = pharmacySlug || selectedSlug || (data.pharmacySlug as string);

    if (!targetSlug) {
      setStatus("error");
      setErrorMessage("Please select a pharmacy branch to contact.");
      return;
    }

    if (!phoneNormalized.ok) {
      setPhoneTouched(true);
      setStatus("error");
      setErrorMessage("Enter a valid Kenyan mobile number like 0712 345 678.");
      return;
    }

    if (message.trim().length < 10) {
      setStatus("error");
      setErrorMessage("Please include at least 10 characters in your message so the pharmacist can help.");
      return;
    }

    setStatus("submitting");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          name: name.trim(),
          phone: phoneNormalized.mpesa,
          email: email.trim(),
          subject,
          message: message.trim(),
          pharmacySlug: targetSlug,
        }),
      });
      if (!res.ok) {
        const errPayload = await res.json().catch(() => null);
        const firstFieldErr = errPayload?.fields
          ? (Object.values(errPayload.fields).flat()[0] as string | undefined)
          : undefined;
        const friendly =
          firstFieldErr ||
          (errPayload?.error === "validation_failed"
            ? "Please check the highlighted fields and try again."
            : errPayload?.error);
        throw new Error(friendly || "Failed");
      }
      setStatus("success");
      setName("");
      setPhone("");
      setPhoneTouched(false);
      setEmail("");
      setSubject("");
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
        title="Message received"
        message="Thank you for contacting the pharmacy. A team member will respond within one business day. For urgent medication needs, please call us directly."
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
      {!pharmacySlug && pharmacies.length > 0 && (
        <SelectInput
          label="Pharmacy branch"
          id="pharmacySlug"
          name="pharmacySlug"
          required
          value={selectedSlug}
          onChange={(e) => setSelectedSlug(e.target.value)}
        >
          <option value="" disabled>
            Select a pharmacy branch to contact
          </option>
          {pharmacies.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name} {p.address ? `(${p.address})` : ""}
            </option>
          ))}
        </SelectInput>
      )}
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <TextInput
          label="Full name"
          id="name"
          required
          autoComplete="name"
          placeholder="Jane Doe"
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
            aria-describedby="contact-phone-hint"
            onChange={(e) => setPhone(e.target.value)}
            onBlur={() => setPhoneTouched(true)}
          />
          {phoneNormalized.ok ? (
            <p
              id="contact-phone-hint"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--status-success)]"
              aria-live="polite"
            >
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Formatted as {phoneNormalized.e164}</span>
            </p>
          ) : phoneError ? (
            <p
              id="contact-phone-hint"
              role="alert"
              className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[var(--status-danger)]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{phoneError}</span>
            </p>
          ) : (
            <p id="contact-phone-hint" className="mt-1 text-xs text-[var(--text-tertiary)]">
              Used only so the pharmacy can call you back about this enquiry.
            </p>
          )}
        </div>
      </div>
      <TextInput
        label="Email"
        id="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <SelectInput
        label="Subject"
        id="subject"
        required
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
      >
        <option value="" disabled>
          Select a topic
        </option>
        <option value="general">General enquiry</option>
        <option value="prescription">Prescription question</option>
        <option value="insurance">Insurance</option>
        <option value="services">Services</option>
        <option value="other">Other</option>
      </SelectInput>
      <div className="min-w-0">
        <TextArea
          label="Message"
          id="message"
          required
          minLength={10}
          rows={5}
          placeholder="How can we help?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <p className="mt-1 text-xs text-[var(--text-tertiary)]">
          {message.trim().length < 10
            ? `At least 10 characters (${message.trim().length}/10).`
            : "Thanks — that gives our team enough detail to respond."}
        </p>
      </div>
      {/* Honeypot spam protection */}
      <div className="absolute left-[-9999px]" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {status === "error" && (
        <p
          className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--status-danger)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm leading-relaxed text-[var(--status-danger)]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage || "Something went wrong. Please try again or call us directly."}</span>
        </p>
      )}
      <button
        type="submit"
        className="btn-primary min-h-12 w-full justify-center sm:w-auto"
        disabled={status === "submitting"}
      >
        {status === "submitting" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
