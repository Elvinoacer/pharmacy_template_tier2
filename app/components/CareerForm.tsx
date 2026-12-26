"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AlertCircle, Check, Upload } from "lucide-react";
import TenantLink, { useTenantSlug } from "./TenantLink";
import { FormSuccess, SelectInput, TextArea, TextInput } from "./FormField";
import { normalizeKenyaPhone } from "@/app/lib/phone";

type CareerRole = { id: string; title: string };

export default function CareerForm({
  defaultRole,
  roles,
  pharmacySlug: pharmacySlugProp,
}: {
  defaultRole?: string;
  roles?: CareerRole[];
  pharmacySlug?: string;
}) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [role, setRole] = useState(defaultRole || "");
  const [message, setMessage] = useState("");
  const [fileName, setFileName] = useState("");
  const tenantSlug = useTenantSlug();
  const pharmacySlug = pharmacySlugProp || tenantSlug || undefined;
  const roleOptions = roles ?? [];

  const phoneNormalized = useMemo(() => normalizeKenyaPhone(phone), [phone]);
  const phoneError =
    phoneTouched && phone.trim().length > 0 && !phoneNormalized.ok
      ? "Enter a valid Kenyan mobile number like 0712 345 678."
      : null;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");

    if (!phoneNormalized.ok) {
      setPhoneTouched(true);
      setErrorMessage("Enter a valid Kenyan mobile number like 0712 345 678.");
      setStatus("error");
      return;
    }

    setStatus("submitting");
    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set("name", name.trim());
    formData.set("email", email.trim());
    formData.set("phone", phoneNormalized.e164);
    formData.set("role", role);
    formData.set("message", message.trim());
    if (pharmacySlug) {
      formData.set("pharmacySlug", pharmacySlug);
    }

    try {
      const res = await fetch("/api/careers", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit application");
      }
      setStatus("success");
      setName("");
      setEmail("");
      setPhone("");
      setPhoneTouched(false);
      setRole(defaultRole || "");
      setMessage("");
      form.reset();
      setFileName("");
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again or email your CV directly.",
      );
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <FormSuccess
        title="Application received"
        message="Thank you for your interest in joining the pharmacy team. Applications are reviewed regularly and shortlisted candidates will be contacted."
        actions={
          <>
            <TenantLink
              href="/pharmacies"
              className="btn-primary min-h-12 w-full justify-center text-sm sm:w-auto"
            >
              Explore pharmacies
            </TenantLink>
            <TenantLink
              href="/medicines"
              className="btn-ghost min-h-12 w-full justify-center text-sm sm:w-auto"
            >
              Browse medicines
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
          label="Full name"
          id="name"
          required
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <TextInput
          label="Email"
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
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
          aria-describedby="career-phone-hint"
          onChange={(e) => setPhone(e.target.value)}
          onBlur={() => setPhoneTouched(true)}
        />
        {phoneNormalized.ok ? (
          <p
            id="career-phone-hint"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--status-success)]"
            aria-live="polite"
          >
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Formatted as {phoneNormalized.e164}</span>
          </p>
        ) : phoneError ? (
          <p
            id="career-phone-hint"
            role="alert"
            className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[var(--status-danger)]"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{phoneError}</span>
          </p>
        ) : (
          <p id="career-phone-hint" className="mt-1 text-xs text-[var(--text-tertiary)]">
            Used only to contact shortlisted candidates about interviews.
          </p>
        )}
      </div>
      <SelectInput
        label="Role"
        id="role"
        required
        value={role}
        onChange={(e) => setRole(e.target.value)}
      >
        <option value="" disabled>
          Select a position
        </option>
        {roleOptions.map((item) => (
          <option key={item.id} value={item.title}>
            {item.title}
          </option>
        ))}
        <option value="General application">General application</option>
      </SelectInput>

      <div className="min-w-0">
        <label
          htmlFor="cv"
          className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
        >
          CV / resume <span className="text-[var(--status-danger)]">*</span>
        </label>
        <label
          htmlFor="cv"
          className="flex min-h-20 min-w-0 cursor-pointer items-center gap-3 rounded-[var(--radius-md)] border border-dashed border-[var(--border-control)] bg-[var(--bg-surface-subtle)] px-4 py-3.5 transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] focus-within:ring-2 focus-within:ring-[var(--brand-primary)]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--bg-surface)] text-[var(--brand-primary)]">
            <Upload className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">
              {fileName || "Choose CV or resume"}
            </span>
            <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">
              PDF or Word · max 5 MB
            </span>
          </span>
          <input
            id="cv"
            name="cv"
            type="file"
            required
            accept=".pdf,.doc,.docx"
            className="sr-only"
            onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
          />
        </label>
        {fileName && (
          <p className="mt-1.5 break-all text-xs text-[var(--text-secondary)]">
            Selected: {fileName}
          </p>
        )}
      </div>

      <TextArea
        label="Cover note (optional)"
        id="message"
        rows={4}
        placeholder="Tell us why you would like to join."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />

      <div className="absolute left-[-9999px]" aria-hidden="true">
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {status === "error" && (
        <p
          className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--status-danger)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm leading-relaxed text-[var(--status-danger)]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {errorMessage ||
              "Something went wrong. Please try again or email your CV directly."}
          </span>
        </p>
      )}

      <button
        type="submit"
        className="btn-primary min-h-12 w-full justify-center sm:w-auto"
        disabled={status === "submitting"}
      >
        {status === "submitting" ? "Submitting…" : "Submit application"}
      </button>
    </form>
  );
}
