"use client";

/* Private preview endpoint requires the browser session cookie, so these
 * images intentionally bypass Next/Image's server-side optimizer. */
/* eslint-disable @next/next/no-img-element */

import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  FileCheck2,
  Loader2,
  Save,
  ShieldCheck,
  UploadCloud,
  UserCheck,
  UserRound,
} from "lucide-react";
import {
  savePharmacyVerificationProfileAction,
  type VerificationActionState,
} from "@/app/actions/pharmacy-verification";
import type { PharmacyOnboardingSnapshot } from "@/app/lib/services/pharmacy-onboarding-journey";
import styles from "@/app/components/onboard/OnboardSurface.module.css";
import polish from "@/app/components/onboard/OnboardFormPolish.module.css";

type DocumentKind = "license" | "business";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const FACILITY_TYPES = [
  "Retail Pharmacy / Community Chemist",
  "Wholesale & Distribution",
  "Hospital Pharmacy Unit",
  "Institutional Dispensary",
];

const OWNERSHIP_TYPES = [
  "Sole Proprietorship",
  "Partnership",
  "Limited Liability Company (LLC / Ltd)",
  "Faith-Based / NGO Health Facility",
];

function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`${styles.field} ${polish.formField} ${className || ""}`}>
      <span className={`${styles.fieldLabel} ${polish.fieldLabel}`}>{label}</span>
      {children}
      {hint ? <span className={`${styles.fieldHint} ${polish.fieldHint}`}>{hint}</span> : null}
    </label>
  );
}

function SectionHeading({
  icon,
  title,
  subtitle,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-3 flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
        {icon}
      </span>
      <div>
        <h3 className="text-sm font-bold text-[var(--text-primary)]">{title}</h3>
        <p className="text-xs text-[var(--text-secondary)]">{subtitle}</p>
      </div>
    </div>
  );
}

function previewSrc(pharmacyId: string, kind: DocumentKind, version: number) {
  const params = new URLSearchParams({ pharmacyId, kind, v: String(version) });
  return `/api/onboard/verification-documents?${params.toString()}`;
}

export function VerificationInformationStep({
  snapshot,
  isReviewEdit = false,
}: {
  snapshot: PharmacyOnboardingSnapshot;
  isReviewEdit?: boolean;
}) {
  const router = useRouter();
  const pharmacy = snapshot.pharmacy;
  const profile = snapshot.verificationProfile;
  const drafts = snapshot.documentDrafts;
  const user = snapshot.user;

  const [state, formAction, pending] = useActionState(
    savePharmacyVerificationProfileAction,
    {} as VerificationActionState,
  );

  const [licenseDocumentUrl, setLicenseDocumentUrl] = useState(
    drafts.license?.reference || pharmacy?.licenseDocumentUrl || "",
  );
  const [businessDocumentUrl, setBusinessDocumentUrl] = useState(
    drafts.business?.reference || profile?.businessDocumentUrl || "",
  );
  const [licensePreviewVersion, setLicensePreviewVersion] = useState(0);
  const [businessPreviewVersion, setBusinessPreviewVersion] = useState(0);
  const [uploading, setUploading] = useState<DocumentKind | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [authorityConfirmed, setAuthorityConfirmed] = useState(
    Boolean(profile?.applicantAuthorityConfirmed),
  );

  const [ppbPremisesNumber, setPpbPremisesNumber] = useState(
    pharmacy?.ppbPremisesNumber || pharmacy?.licenseNumber || "",
  );
  const [facilityType, setFacilityType] = useState(
    profile?.facilityType || "Retail Pharmacy / Community Chemist",
  );
  const [physicalAddress, setPhysicalAddress] = useState(
    profile?.physicalAddress || (pharmacy?.city ? `${pharmacy.city}, Kenya` : ""),
  );
  const [licenseExpiryDate, setLicenseExpiryDate] = useState(
    profile?.licenseExpiryDate || "",
  );
  const [superintendentName, setSuperintendentName] = useState(
    profile?.superintendentName || "",
  );
  const [superintendentRegistrationNumber, setSuperintendentRegistrationNumber] = useState(
    profile?.superintendentRegistrationNumber || "",
  );
  const [superintendentPracticeLicenseNumber, setSuperintendentPracticeLicenseNumber] = useState(
    profile?.superintendentPracticeLicenseNumber || "",
  );
  const [ownershipType, setOwnershipType] = useState(
    profile?.ownershipType || "Sole Proprietorship",
  );
  const [businessRegistrationNumber, setBusinessRegistrationNumber] = useState(
    profile?.businessRegistrationNumber || "",
  );
  const [kraPin, setKraPin] = useState(pharmacy?.kraPin || "");

  const hasSavedRef = useRef(false);

  // Sync echoed non-secret values on validation / save failure
  useEffect(() => {
    if (!state.values) return;
    if (typeof state.values.ppbPremisesNumber === "string") setPpbPremisesNumber(state.values.ppbPremisesNumber);
    if (typeof state.values.facilityType === "string" && state.values.facilityType) setFacilityType(state.values.facilityType);
    if (typeof state.values.physicalAddress === "string") setPhysicalAddress(state.values.physicalAddress);
    if (typeof state.values.licenseExpiryDate === "string") setLicenseExpiryDate(state.values.licenseExpiryDate);
    if (typeof state.values.superintendentName === "string") setSuperintendentName(state.values.superintendentName);
    if (typeof state.values.superintendentRegistrationNumber === "string") {
      setSuperintendentRegistrationNumber(state.values.superintendentRegistrationNumber);
    }
    if (typeof state.values.superintendentPracticeLicenseNumber === "string") {
      setSuperintendentPracticeLicenseNumber(state.values.superintendentPracticeLicenseNumber);
    }
    if (typeof state.values.ownershipType === "string" && state.values.ownershipType) setOwnershipType(state.values.ownershipType);
    if (typeof state.values.businessRegistrationNumber === "string") {
      setBusinessRegistrationNumber(state.values.businessRegistrationNumber);
    }
    if (typeof state.values.kraPin === "string") setKraPin(state.values.kraPin.toUpperCase());
  }, [state.values]);

  useEffect(() => {
    if (state.success && !hasSavedRef.current) {
      hasSavedRef.current = true;
      if (isReviewEdit) {
        router.push(`/onboard?stage=review&pharmacyId=${pharmacy?.id}`);
      } else {
        router.refresh();
      }
    }
  }, [state.success, isReviewEdit, router, pharmacy?.id]);

  if (!pharmacy) return null;

  const hasAtLeastOneDoc = Boolean(licenseDocumentUrl || businessDocumentUrl);
  const hasOptionalDetails = Boolean(
    ppbPremisesNumber.trim() ||
      licenseExpiryDate.trim() ||
      superintendentName.trim() ||
      superintendentRegistrationNumber.trim() ||
      superintendentPracticeLicenseNumber.trim() ||
      businessRegistrationNumber.trim() ||
      kraPin.trim(),
  );
  const requiredReadyCount = (hasAtLeastOneDoc ? 1 : 0) + (authorityConfirmed ? 1 : 0);
  const isOwnerSuperintendent = Boolean(
    user?.fullName && superintendentName.trim().toLowerCase() === user.fullName.trim().toLowerCase(),
  );

  async function handleFileUpload(file: File, kind: DocumentKind) {
    if (!ALLOWED_TYPES.has(file.type)) {
      setUploadError("Please choose a JPEG, PNG, or WebP image file.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError("File is larger than 10 MB. Choose a smaller photo or scan.");
      return;
    }

    setUploading(kind);
    setUploadError(null);
    try {
      const body = new FormData();
      body.set("pharmacyId", pharmacy!.id);
      body.set("kind", kind);
      body.set("file", file);
      const res = await fetch("/api/onboard/verification-documents", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reference) {
        throw new Error(data.message || "Document upload failed. Please try again.");
      }
      const v = Date.now();
      if (kind === "license") {
        setLicenseDocumentUrl(data.reference);
        setLicensePreviewVersion(v);
      } else {
        setBusinessDocumentUrl(data.reference);
        setBusinessPreviewVersion(v);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Document upload failed. Please try again.");
    } finally {
      setUploading(null);
    }
  }

  function handleToggleOwnerSuperintendent(checked: boolean) {
    if (!user?.fullName) return;
    if (checked) {
      setSuperintendentName(user.fullName);
    } else if (isOwnerSuperintendent) {
      setSuperintendentName("");
    }
  }

  return (
    <div className={`${styles.form} ${polish.wizardShell}`} aria-busy={pending}>
      <div className={polish.topline}>
        <span className={polish.stepPill}>Step 3 of 5 · Verification Evidence</span>
        <span className={requiredReadyCount === 2 ? polish.savedPill : polish.securePill}>
          {requiredReadyCount === 2 ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" aria-hidden="true" /> Ready to continue
            </>
          ) : (
            <>
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> {requiredReadyCount} of 2 required items ready
            </>
          )}
        </span>
      </div>

      <header className={`${styles.formHead} ${polish.heading}`}>
        <h2>Upload verification evidence</h2>
        <p>
          Upload at least one document photo (PPB Licence or Business Registration / CR12) and confirm your authority below. Reference numbers are optional — our reviewers can read them from your document.
        </p>
      </header>

      {/* Compact live required checklist */}
      <div
        role="status"
        className="mb-4 flex flex-wrap items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 text-xs"
      >
        <span className="font-semibold text-[var(--text-primary)]">
          {requiredReadyCount} of 2 required items ready:
        </span>
        <span
          className={`inline-flex items-center gap-1.5 font-medium ${
            hasAtLeastOneDoc ? "text-[var(--status-success)]" : "text-[var(--text-secondary)]"
          }`}
        >
          <CheckCircle2
            className={`h-3.5 w-3.5 ${hasAtLeastOneDoc ? "text-[var(--status-success)]" : "text-[var(--text-tertiary)]"}`}
            aria-hidden="true"
          />
          1 document image
        </span>
        <span
          className={`inline-flex items-center gap-1.5 font-medium ${
            authorityConfirmed ? "text-[var(--status-success)]" : "text-[var(--text-secondary)]"
          }`}
        >
          <CheckCircle2
            className={`h-3.5 w-3.5 ${authorityConfirmed ? "text-[var(--status-success)]" : "text-[var(--text-tertiary)]"}`}
            aria-hidden="true"
          />
          Authority declaration
        </span>
      </div>

      {state.error ? (
        <p className={`${styles.alert} ${styles.alertError} mb-4`} role="alert">
          {state.error}
        </p>
      ) : null}

      {uploadError ? (
        <p className={`${styles.alert} ${styles.alertError} mb-4`} role="alert">
          {uploadError}
        </p>
      ) : null}

      <form action={formAction}>
        <input type="hidden" name="pharmacyId" value={pharmacy.id} />
        <input type="hidden" name="licenseDocumentUrl" value={licenseDocumentUrl} />
        <input type="hidden" name="businessDocumentUrl" value={businessDocumentUrl} />
        <input type="hidden" name="ppbPremisesNumber" value={ppbPremisesNumber} />
        <input type="hidden" name="licenseNumber" value={ppbPremisesNumber} />
        <input type="hidden" name="facilityType" value={facilityType} />
        <input type="hidden" name="physicalAddress" value={physicalAddress} />
        <input type="hidden" name="licenseExpiryDate" value={licenseExpiryDate} />
        <input type="hidden" name="superintendentName" value={superintendentName} />
        <input type="hidden" name="superintendentRegistrationNumber" value={superintendentRegistrationNumber} />
        <input type="hidden" name="superintendentPracticeLicenseNumber" value={superintendentPracticeLicenseNumber} />
        <input type="hidden" name="ownershipType" value={ownershipType} />
        <input type="hidden" name="businessRegistrationNumber" value={businessRegistrationNumber} />
        <input type="hidden" name="kraPin" value={kraPin} />

        <div className={polish.contentStack}>
          {/* 1. Dual document uploaders (Required: at least one) */}
          <section className={polish.panel}>
            <SectionHeading
              icon={<UploadCloud className="h-5 w-5" aria-hidden="true" />}
              title="1. Official document image (required — upload at least 1)"
              subtitle="Provide your PPB Licence OR your Business Registration / CR12. Both are stored privately and never shown publicly."
            />

            <div className="grid gap-4 md:grid-cols-2">
              {/* Option A: PPB Licence */}
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5">
                <span className="mb-1 block text-xs font-bold text-[var(--text-primary)]">
                  Option A: PPB Licence photo or scan
                </span>
                <p className="mb-3 text-xs text-[var(--text-secondary)]">
                  Annual practice licence or premises certificate.
                </p>

                {licenseDocumentUrl ? (
                  <div className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--status-success)_35%,transparent)] bg-[var(--status-success-soft)] p-2.5">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[color-mix(in_srgb,var(--status-success)_28%,transparent)] bg-[var(--bg-surface)]">
                      <img
                        src={previewSrc(pharmacy.id, "license", licensePreviewVersion)}
                        alt="PPB licence preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="flex items-center gap-1 text-xs font-bold text-[var(--status-success)]">
                        <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" /> Uploaded
                      </span>
                      <span className="block truncate text-[11px] text-[var(--text-secondary)]">
                        Stored securely
                      </span>
                    </div>
                    <label className="btn-ghost min-h-9 shrink-0 cursor-pointer px-2.5 text-xs">
                      Replace
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={uploading !== null}
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleFileUpload(f, "license");
                        }}
                      />
                    </label>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[var(--radius-md)] border-2 border-dashed border-[var(--border-control)] bg-[var(--bg-surface)] p-4 text-center transition-colors hover:border-[var(--brand-primary)]">
                    {uploading === "license" ? (
                      <Loader2 className="h-5 w-5 animate-spin text-[var(--brand-primary)]" aria-hidden="true" />
                    ) : (
                      <UploadCloud className="h-5 w-5 text-[var(--text-tertiary)]" aria-hidden="true" />
                    )}
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {uploading === "license" ? "Uploading securely…" : "Upload PPB Licence"}
                    </span>
                    <span className="text-[11px] text-[var(--text-tertiary)]">JPEG, PNG, or WebP · max 10 MB</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploading !== null}
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleFileUpload(f, "license");
                      }}
                    />
                  </label>
                )}
              </div>

              {/* Option B: Business Registration / CR12 */}
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5">
                <span className="mb-1 block text-xs font-bold text-[var(--text-primary)]">
                  Option B: Business Registration / CR12
                </span>
                <p className="mb-3 text-xs text-[var(--text-secondary)]">
                  Certificate of registration, CR12, or business permit.
                </p>

                {businessDocumentUrl ? (
                  <div className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--status-success)_35%,transparent)] bg-[var(--status-success-soft)] p-2.5">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[color-mix(in_srgb,var(--status-success)_28%,transparent)] bg-[var(--bg-surface)]">
                      <img
                        src={previewSrc(pharmacy.id, "business", businessPreviewVersion)}
                        alt="Business registration preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="flex items-center gap-1 text-xs font-bold text-[var(--status-success)]">
                        <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" /> Uploaded
                      </span>
                      <span className="block truncate text-[11px] text-[var(--text-secondary)]">
                        Stored securely
                      </span>
                    </div>
                    <label className="btn-ghost min-h-9 shrink-0 cursor-pointer px-2.5 text-xs">
                      Replace
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={uploading !== null}
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleFileUpload(f, "business");
                        }}
                      />
                    </label>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[var(--radius-md)] border-2 border-dashed border-[var(--border-control)] bg-[var(--bg-surface)] p-4 text-center transition-colors hover:border-[var(--brand-primary)]">
                    {uploading === "business" ? (
                      <Loader2 className="h-5 w-5 animate-spin text-[var(--brand-primary)]" aria-hidden="true" />
                    ) : (
                      <UploadCloud className="h-5 w-5 text-[var(--text-tertiary)]" aria-hidden="true" />
                    )}
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {uploading === "business" ? "Uploading securely…" : "Upload Business Cert"}
                    </span>
                    <span className="text-[11px] text-[var(--text-tertiary)]">JPEG, PNG, or WebP · max 10 MB</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploading !== null}
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleFileUpload(f, "business");
                      }}
                    />
                  </label>
                )}
              </div>
            </div>
          </section>

          {/* 2. Optional regulatory & pharmacist metadata (collapsed by default) */}
          <details
            className={`${styles.optional} ${polish.optionalPanel}`}
            open={hasOptionalDetails || state.field === "ppbPremisesNumber"}
          >
            <summary>
              <span className="inline-flex items-center gap-2 !ml-0 !text-sm !font-semibold !text-[var(--text-primary)]">
                <Building2 className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                Add licence number, superintendent &amp; KRA PIN
              </span>
              <span>Optional</span>
            </summary>
            <div className={polish.optionalBody}>
              <p className="text-xs text-[var(--text-secondary)]">
                Adding these now speeds up review, or leave them blank and our team will read them from your uploaded document.
              </p>

              {/* Facility classification */}
              <div>
                <span className={`${styles.fieldLabel} ${polish.fieldLabel}`}>Facility type (optional)</span>
                <div className={polish.chipGroup}>
                  {FACILITY_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFacilityType(type)}
                      className={`${polish.chipBtn} ${facilityType === type ? polish.chipBtnActive : ""}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className={polish.fieldsGrid}>
                <Field label="PPB premises / licence number (optional)" hint="e.g. PPB/PREM/2024/1234">
                  <input
                    name="ppbPremisesNumberInput"
                    value={ppbPremisesNumber}
                    onChange={(e) => setPpbPremisesNumber(e.target.value)}
                    className="input-admin"
                    placeholder="e.g. PPB/PREM/2024/1234"
                  />
                </Field>
                <Field label="Physical address / landmark (optional)" hint="Building, street, or nearby landmark.">
                  <input
                    name="physicalAddressInput"
                    value={physicalAddress}
                    onChange={(e) => setPhysicalAddress(e.target.value)}
                    className="input-admin"
                    placeholder="e.g. Ground Floor, Biashara Street"
                  />
                </Field>
                <Field label="Licence expiry date (optional)" hint="Current annual licence expiry date.">
                  <input
                    type="date"
                    name="licenseExpiryDateInput"
                    value={licenseExpiryDate}
                    onChange={(e) => setLicenseExpiryDate(e.target.value)}
                    className="input-admin"
                  />
                </Field>
              </div>

              {/* Superintendent pharmacist */}
              <div className="border-t border-[var(--border-subtle)] pt-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <SectionHeading
                    icon={<UserRound className="h-4 w-4" aria-hidden="true" />}
                    title="Superintendent pharmacist (optional)"
                    subtitle="Licensed professional responsible for these premises."
                  />
                  {user?.fullName ? (
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]">
                      <input
                        type="checkbox"
                        checked={isOwnerSuperintendent}
                        onChange={(e) => handleToggleOwnerSuperintendent(e.target.checked)}
                        className="h-3.5 w-3.5 accent-[var(--brand-primary)]"
                      />
                      <UserCheck className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
                      I am the Superintendent Pharmacist
                    </label>
                  ) : null}
                </div>

                <div className={polish.fieldsGrid}>
                  <Field label="Superintendent full name (optional)">
                    <input
                      name="superintendentNameInput"
                      value={superintendentName}
                      onChange={(e) => setSuperintendentName(e.target.value)}
                      className="input-admin font-medium"
                      placeholder="e.g. Dr. Jane Mwangi"
                    />
                  </Field>
                  <Field label="PPB registration number (optional)">
                    <input
                      name="superintendentRegistrationNumberInput"
                      value={superintendentRegistrationNumber}
                      onChange={(e) => setSuperintendentRegistrationNumber(e.target.value)}
                      className="input-admin"
                      placeholder="e.g. REG-4321"
                    />
                  </Field>
                  <Field label="Practice licence number (optional)">
                    <input
                      name="superintendentPracticeLicenseNumberInput"
                      value={superintendentPracticeLicenseNumber}
                      onChange={(e) => setSuperintendentPracticeLicenseNumber(e.target.value)}
                      className="input-admin"
                      placeholder="e.g. PL-2024-9988"
                    />
                  </Field>
                </div>
              </div>

              {/* Business ownership & tax */}
              <div className="border-t border-[var(--border-subtle)] pt-4">
                <SectionHeading
                  icon={<BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />}
                  title="Business entity & tax (optional)"
                  subtitle="Ownership structure and registration references."
                />
                <div className="mb-3">
                  <span className={`${styles.fieldLabel} ${polish.fieldLabel}`}>Ownership structure (optional)</span>
                  <div className={polish.chipGroup}>
                    {OWNERSHIP_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setOwnershipType(type)}
                        className={`${polish.chipBtn} ${ownershipType === type ? polish.chipBtnActive : ""}`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                <div className={polish.fieldsGrid}>
                  <Field label="Business registration number (optional)">
                    <input
                      name="businessRegistrationNumberInput"
                      value={businessRegistrationNumber}
                      onChange={(e) => setBusinessRegistrationNumber(e.target.value)}
                      className="input-admin"
                      placeholder="e.g. BN-ABCD1234 or CPR/2022/..."
                    />
                  </Field>
                  <Field label="KRA PIN (optional)">
                    <input
                      name="kraPinInput"
                      value={kraPin}
                      onChange={(e) => setKraPin(e.target.value.toUpperCase())}
                      className="input-admin uppercase"
                      placeholder="e.g. P051234567Z"
                    />
                  </Field>
                </div>
              </div>
            </div>
          </details>

          {/* 3. Required authority declaration */}
          <section className={polish.authorityCard}>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                name="applicantAuthorityConfirmed"
                checked={authorityConfirmed}
                onChange={(e) => setAuthorityConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-[var(--border-control)] accent-[var(--brand-primary)]"
              />
              <span className="text-xs leading-relaxed text-[var(--text-primary)]">
                <strong className="mb-0.5 block text-sm font-bold text-[var(--brand-primary)]">
                  Applicant Authority Declaration (required)
                </strong>
                I confirm that I am authorised to register and represent this pharmacy on the Afyvia Network, and that the information provided is accurate to the best of my knowledge.
              </span>
            </label>
          </section>
        </div>

        <div className={`${styles.actions} ${polish.actionsBar} mt-5`}>
          <div className="flex flex-wrap items-center gap-2">
            {isReviewEdit ? (
              <button
                type="button"
                onClick={() => router.push(`/onboard?stage=review&pharmacyId=${pharmacy.id}`)}
                className={`btn-ghost justify-center ${polish.secondaryAction}`}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Cancel
              </button>
            ) : null}

            <button
              type="submit"
              name="intent"
              value="draft"
              disabled={pending}
              className={`btn-ghost justify-center ${polish.secondaryAction}`}
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Save draft
            </button>
          </div>

          <button
            className={`btn-primary justify-center ${polish.primaryAction}`}
            type="submit"
            disabled={pending || !hasAtLeastOneDoc || !authorityConfirmed}
          >
            {pending
              ? "Saving verification details…"
              : isReviewEdit
                ? "Save & return to review"
                : "Save & continue to payment"}
            {!pending ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
          </button>
        </div>
      </form>
    </div>
  );
}
