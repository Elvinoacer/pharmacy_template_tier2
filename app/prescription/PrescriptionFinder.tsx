"use client";
import NearbyLocation from "@/app/components/location/NearbyLocation";
import { useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Camera,
  Check,
  ChevronDown,
  FileUp,
  Loader2,
  MapPin,
  PackageSearch,
  Search,
  Send,
  ShieldCheck,
  Split,
} from "lucide-react";
import { normalizeKenyaPhone } from "@/app/lib/phone";
import { AtmosphericCanvas, EditorialReveal, GlimmerCard } from "@/app/components/motion";
import RefillForm from "@/app/components/RefillForm";
import CareHero from "@/app/components/care/CareHero";
import { UploadFeedback } from "@/app/components/prescription/UploadFeedback";
import {
  MAX_PRESCRIPTION_MEDICINES,
  prescriptionNames,
} from "@/app/lib/prescription-discovery";
import {
  availabilityOffer,
  splitAvailabilityOffers,
  type CareOffer,
  type CareResult,
} from "@/app/lib/care-availability";
import {
  availabilitySearchFeedback,
  feedbackFromApiPayload,
  photoReadFeedback,
  type UploadFeedbackModel,
} from "@/app/lib/prescription-upload-feedback";
import pageStyles from "@/app/components/care/CarePages.module.css";
import styles from "./PrescriptionFinder.module.css";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_IMAGE_EXT = /\.(?:jpe?g|png|webp)$/i;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export default function PrescriptionFinder({
  mode = "prescription",
  initialResults = null,
  initialError = "",
  initialMedicineQuery = "",
  initialPharmacySlug = "",
  nearby = false,
  pharmacies = [],
}: {
  mode?: "prescription" | "refill";
  initialResults?: CareResult[] | null;
  initialError?: string;
  initialMedicineQuery?: string;
  initialPharmacySlug?: string;
  nearby?: boolean;
  pharmacies?: Array<{
    id: string;
    name: string;
    slug: string;
    city: string | null;
    county: string | null;
    distanceKm?: number | null;
  }>;
}) {
  const defaultPharmacySlug =
    (initialPharmacySlug &&
      pharmacies.find((p) => p.slug.toLowerCase() === initialPharmacySlug.toLowerCase())?.slug) ||
    pharmacies[0]?.slug ||
    "";
  const [names, setNames] = useState(
    initialResults?.map((r) => r.name).join("\n") || initialMedicineQuery || "",
  );
  const [area, setArea] = useState("");
  const [showTypeForm, setShowTypeForm] = useState(
    mode === "refill" || Boolean(initialResults?.length || initialError || initialMedicineQuery),
  );
  const [busy, setBusy] = useState<"reading" | "searching" | null>(null);
  const [feedback, setFeedback] = useState<UploadFeedbackModel | null>(
    initialError
      ? {
          code: "initial",
          tone: "warning",
          title: "This listing needs another look",
          message: initialError,
          actions: [
            { id: "focus_names", label: "Search another medicine", variant: "primary" },
            { id: "browse", label: "Browse medicines", href: "/medicines", variant: "ghost" },
            { id: "refer", label: "Send to a pharmacist", variant: "secondary" },
          ],
        }
      : null,
  );
  const [results, setResults] = useState<CareResult[] | null>(initialResults);
  const [request, setRequest] = useState<CareOffer | null>(null);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [showReferral, setShowReferral] = useState(false);
  const [referralName, setReferralName] = useState("");
  const [referralPhone, setReferralPhone] = useState("");
  const [referralPhoneTouched, setReferralPhoneTouched] = useState(false);
  const [referralPharmacySlug, setReferralPharmacySlug] = useState(defaultPharmacySlug);
  const [pharmacyQuery, setPharmacyQuery] = useState("");
  const [referralBusy, setReferralBusy] = useState(false);
  const [referralSuccess, setReferralSuccess] = useState<string | null>(null);
  const [referralFeedback, setReferralFeedback] = useState<UploadFeedbackModel | null>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const namesInput = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const referralSection = useRef<HTMLElement>(null);
  const normalizedReferralPhone = useMemo(
    () => normalizeKenyaPhone(referralPhone),
    [referralPhone],
  );
  const referralPhoneInvalid =
    referralPhoneTouched && referralPhone.trim().length > 0 && !normalizedReferralPhone.ok;
  const filteredPharmacies = useMemo(() => {
    const needle = pharmacyQuery.trim().toLowerCase();
    if (!needle) return pharmacies;
    return pharmacies.filter((pharmacy) =>
      [pharmacy.name, pharmacy.city, pharmacy.county]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(needle)),
    );
  }, [pharmacies, pharmacyQuery]);

  function openReferral() {
    setShowReferral(true);
    requestAnimationFrame(() => {
      referralSection.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }

  function handleFeedbackAction(id: string) {
    if (id === "retry_photo") {
      fileInput.current?.click();
      return;
    }
    if (id === "focus_names") {
      setShowTypeForm(true);
      requestAnimationFrame(() => {
        namesInput.current?.focus();
        namesInput.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      });
      return;
    }
    if (id === "search" || id === "retry_search") {
      void search();
      return;
    }
    if (id === "retry_submit") {
      const form = referralSection.current?.querySelector("form");
      if (form instanceof HTMLFormElement) form.requestSubmit();
      return;
    }
    if (id === "refer") openReferral();
  }

  async function readPhoto(file?: File) {
    if (!file) return;
    if (file.size === 0) {
      setFeedback(photoReadFeedback({ code: "missing_file" }));
      return;
    }
    const typeOk =
      ALLOWED_IMAGE_TYPES.has(file.type) ||
      (!file.type && ALLOWED_IMAGE_EXT.test(file.name));
    if (!typeOk) {
      const base = photoReadFeedback({ code: "invalid_type" });
      setFeedback({
        ...base,
        message: `“${file.name}” isn’t a supported image format. Choose a JPEG, PNG or WebP photo up to 5 MB — anything you typed below has been kept.`,
      });
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      const mb = (file.size / (1024 * 1024)).toFixed(1);
      const base = photoReadFeedback({ code: "file_too_large" });
      setFeedback({
        ...base,
        message: `“${file.name}” is ${mb} MB (maximum 5 MB). Take a closer crop or pick a smaller photo — anything you typed below has been kept.`,
      });
      return;
    }
    setResults(null);
    setRequest(null);
    setBusy("reading");
    setFeedback(photoReadFeedback({ code: "reading" }));
    const reader = new FileReader();
    reader.onload = () => setUploadedPhoto(reader.result as string);
    reader.onerror = () => {
      setFeedback(photoReadFeedback({ code: "read_failed" }));
      setBusy(null);
    };
    reader.readAsDataURL(file);
    try {
      const body = new FormData();
      body.set("image", file);
      const res = await fetch("/api/prescription-search", {
        method: "POST",
        body,
      });
      const data = await res.json().catch(() => ({}));
      const names = Array.isArray(data.names)
        ? data.names.filter((name: unknown) => typeof name === "string")
        : [];
      if (names.length) {
        setNames(names.join("\n"));
        setShowTypeForm(true);
      }
      const next = feedbackFromApiPayload(
        data,
        photoReadFeedback({
          code: !res.ok
            ? res.status === 429
              ? "rate_limited"
              : "read_failed"
            : names.length
              ? "read_ok"
              : "unreadable",
          nameCount: names.length,
        }),
      );
      setFeedback(next);
      if (next.code === "unreadable" || next.tone === "error") {
        setShowReferral(true);
      }
      if (names.length) {
        requestAnimationFrame(() => namesInput.current?.focus());
      }
    } catch {
      setFeedback(photoReadFeedback({ code: "network" }));
      setShowReferral(true);
    } finally {
      setBusy(null);
    }
  }
  async function search(event?: FormEvent) {
    event?.preventDefault();
    setRequest(null);
    const list = prescriptionNames(names);
    if (
      !list.length ||
      list.length > MAX_PRESCRIPTION_MEDICINES ||
      list.some((n) => n.length < 2 || n.length > 120)
    ) {
      setFeedback(availabilitySearchFeedback({ code: "validation" }));
      namesInput.current?.focus();
      return;
    }
    setBusy("searching");
    setResults(null);
    try {
      const res = await fetch("/api/prescription-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ names: list, area }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback(
          feedbackFromApiPayload(
            data,
            availabilitySearchFeedback({
              code: res.status === 429 ? "rate_limited" : "search_failed",
            }),
          ),
        );
        setShowReferral(true);
        return;
      }
      setResults(data.results);
      setFeedback(null);
      requestAnimationFrame(() => {
        resultHeading.current?.focus();
        resultHeading.current?.scrollIntoView({
          block: "start",
          behavior: "instant",
        });
      });
    } catch {
      setFeedback(availabilitySearchFeedback({ code: "search_failed" }));
      setShowReferral(true);
    } finally {
      setBusy(null);
    }
  }

  const offer = results ? availabilityOffer(results) : null;
  const splitPlan = results ? splitAvailabilityOffers(results) : null;

  async function handleReferralSubmit(e: FormEvent) {
    e.preventDefault();
    setReferralBusy(true);
    setReferralFeedback(null);
    setReferralSuccess(null);
    try {
      const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Nairobi",
      }).format(new Date());
      const targetSlug = referralPharmacySlug || pharmacies[0]?.slug;
      if (!targetSlug) {
        throw new Error("Please choose a pharmacy to refer your prescription to.");
      }
      const res = await fetch("/api/refill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pharmacySlug: targetSlug,
          fullName: referralName.trim(),
          phone: referralPhone.trim(),
          medicine: names.trim() || "Prescription Referral",
          pickupDate: today,
          pickupPreference: "pickup",
          prescriptionPhoto: uploadedPhoto || undefined,
          notes: uploadedPhoto
            ? `[Attached Prescription Photo]\nRequested Items:\n${names}`
            : `Prescription referral for clinical review and sourcing.\nRequested Items:\n${names}`,
          requestKind: "prescription_referral",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.error === "prescription_referral_limit") {
          const selectedName =
            data.selectedPharmacy?.name || "The pharmacy you selected";
          const alternativeName = data.alternative?.name || null;
          const alternativeSlug = data.alternative?.slug || null;

          if (alternativeSlug) setReferralPharmacySlug(alternativeSlug);
          setReferralFeedback({
            code: "referral_capacity",
            tone: "warning",
            title: `${selectedName} is not taking additional Afyvia-routed prescriptions right now`,
            message: alternativeName
              ? `Your prescription was not shared without your permission. ${alternativeName} can receive a new Afyvia referral now, so we selected that pharmacy for you to review before sending.`
              : "Your prescription was not shared. Choose another available pharmacy and send it there instead.",
            actions: alternativeName
              ? [
                  { id: "retry_submit", label: `Send to ${alternativeName}`, variant: "primary" },
                  { id: "pharmacies", label: "Choose another pharmacy", href: "/pharmacies", variant: "ghost" },
                ]
              : [
                  { id: "pharmacies", label: "Choose another pharmacy", href: "/pharmacies", variant: "primary" },
                  { id: "retry_search", label: "Check availability", variant: "secondary" },
                ],
          });
          return;
        }
        throw new Error(
          data.error === "validation_failed"
            ? Object.values(data.fields || {}).flat()[0] || "Check form details."
            : data.error || "Could not submit referral.",
        );
      }
      setReferralSuccess(data.reference || "RF-RECEIVED");
      setReferralFeedback({
        code: "referral_ok",
        tone: "success",
        title: "Prescription sent to the pharmacy",
        message: `Reference ${data.reference || "RF-RECEIVED"}. The team will review the details${uploadedPhoto ? " and the photo" : ""} and contact you. You can keep checking public listings while you wait.`,
        actions: [
          { id: "browse", label: "Browse medicines", href: "/medicines", variant: "ghost" },
          { id: "pharmacies", label: "Find a pharmacy", href: "/pharmacies", variant: "ghost" },
        ],
      });
    } catch (err) {
      setReferralFeedback({
        code: "referral_failed",
        tone: "error",
        title: "We couldn’t send this to the pharmacy",
        message:
          err instanceof Error
            ? `${err.message} You can try again, check availability yourself, or pick another pharmacy.`
            : "Try submitting again, check availability yourself, or pick another pharmacy.",
        actions: [
          { id: "retry_submit", label: "Try sending again", variant: "primary" },
          { id: "retry_search", label: "Check availability", variant: "secondary" },
          { id: "pharmacies", label: "Find a pharmacy", href: "/pharmacies", variant: "ghost" },
        ],
      });
    } finally {
      setReferralBusy(false);
    }
  }
  return (
    <div className={pageStyles.page}>
      <CareHero
        section={mode}
        eyebrow={
          mode === "refill"
            ? "KEEP YOUR CARE GOING"
            : "FROM PAPER TO YOUR NEXT STEP"
        }
        title={mode === "refill" ? "Your routine," : "Your prescription,"}
        accent={
          mode === "refill" ? "with one less worry." : "a clearer next step."
        }
        description={
          mode === "refill"
            ? "Enter your medicine to check stock and request a refill."
            : "Upload a photo or type names to compare stock."
        }
        imageSrc={
          mode === "refill"
            ? "/images/studio/story-mpesa-delivery.webp"
            : "/images/studio/story-rx-verify.webp"
        }
        imageAlt={
          mode === "refill"
            ? "Sealed matte alabaster pharmacy refill parcel on sunlit travertine"
            : "Licensed Kenyan pharmacist reviewing a folded cream prescription card"
        }
        caption={
          mode === "refill"
            ? "Refill matched to local stock"
            : "Pharmacist-reviewed & verified"
        }
      />
      <NearbyLocation active={nearby} />
      <ol className={styles.steps} aria-label="Your progress">
        {["Your medicines", "Availability", "Review request"].map(
          (label, i) => {
            const currentStep = request ? 2 : results ? 1 : 0;
            return (
            <li
              key={label}
              aria-current={currentStep === i ? "step" : undefined}
              data-complete={i < currentStep ? "true" : undefined}
            >
              <span>{i + 1}</span>
              {label}
            </li>
            );
          },
        )}
      </ol>
      {request ? (
        <section
          className={styles.request}
          aria-label="Review medicine request"
        >
          <button className={styles.back} onClick={() => setRequest(null)}>
            <ArrowLeft size={15} aria-hidden /> Back to available medicines
          </button>
          <h2>One step closer to your medicine.</h2>
          <div className={styles.supplier}>
            <div>
              <span>CONNECTED BY AVAILABILITY</span>
              <strong>{request.pharmacy.name}</strong>
            </div>
            <Link href={`/pharmacies/${request.pharmacy.slug}`}>
              About this pharmacy <ArrowUpRight size={15} aria-hidden />
            </Link>
          </div>
          <p className={styles.help}>
            Review your contact details and preferred collection date. The
            pharmacy confirms stock and reviews your original prescription
            before dispensing.{uploadedPhoto ? " Your prescription photo will be securely attached to this request." : ""}
          </p>
          <RefillForm
            key={request.pharmacy.id}
            pharmacyName={request.pharmacy.name}
            pharmacySlug={request.pharmacy.slug}
            inventoryIds={[...new Set(request.lines.map((l) => l.match.id))]}
            initialMedicine={request.lines.map((l) => l.match.name).join("\n")}
            uploadedPhoto={uploadedPhoto}
          />
        </section>
      ) : (
        <>
          <EditorialReveal immediate offsetY={10}>
            <div className={styles.workspaceWrap}>
              <AtmosphericCanvas variant="subtle" />
              <div className={styles.workspace}>
                <GlimmerCard featured className={styles.uploadGlimmer}>
                  <section className={styles.upload} aria-labelledby="upload-heading">
                <div className={styles.dropzoneTop}>
                  <span className={styles.uploadIcon}>
                    <FileUp size={26} aria-hidden />
                  </span>
                  <div className={styles.dropzoneHeading}>
                    <p className={styles.kicker}>
                      {mode === "refill" ? "Snap the pack or script" : "Fastest · Upload a photo"}
                    </p>
                    <h2 id="upload-heading">
                      Bring your prescription. <em>We’ll match stock.</em>
                    </h2>
                  </div>
                </div>
                <p>
                  Clear photo of medicine names and strengths — we read and check nearby pharmacies.
                </p>
                <div className={styles.dropzoneBox}>
                  {uploadedPhoto ? (
                    <div className={styles.preview}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
                      <img src={uploadedPhoto} alt="Uploaded prescription preview" />
                    </div>
                  ) : (
                    <p className={styles.dropzoneHint}>
                      JPEG, PNG or WebP · Up to 5 MB
                    </p>
                  )}
                  <div className={styles.fileRow}>
                    <label className={`${styles.fileLabel} ${styles.fileLabelPrimary}`}>
                      <FileUp size={17} aria-hidden />{" "}
                      {uploadedPhoto ? "Replace photo" : "Upload prescription"}
                      <input
                        ref={fileInput}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={!!busy}
                        onChange={(e) => {
                          void readPhoto(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <label className={styles.fileLabel}>
                      <Camera size={17} aria-hidden /> Take photo
                      <input
                        ref={cameraInput}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        disabled={!!busy}
                        onChange={(e) => {
                          void readPhoto(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div className={styles.privacy}>
                  <p className={styles.privacyLine}>
                    <ShieldCheck size={14} aria-hidden />
                    <span>Crop personal details. Photos stay private unless you attach a referral.</span>
                  </p>
                  <details className={styles.privacyDetails}>
                    <summary>
                      Privacy &amp; KDPA 2019 details
                      <ChevronDown size={14} aria-hidden className={styles.chevron} />
                    </summary>
                    <p>
                      Photo reading uses our AI provider. You review the extracted names before
                      searching, and your photo isn&apos;t shared with pharmacies unless you attach it
                      to a referral (protected under Kenya&apos;s Data Protection Act 2019).
                    </p>
                  </details>
                </div>
                {!showTypeForm && (
                  <button
                    type="button"
                    className={styles.typeToggle}
                    onClick={() => {
                      setShowTypeForm(true);
                      requestAnimationFrame(() => namesInput.current?.focus());
                    }}
                  >
                    or type names instead <ChevronDown size={15} aria-hidden />
                  </button>
                )}
                  </section>
                </GlimmerCard>
              <form
                className={`${styles.form} ${showTypeForm ? styles.formExpanded : styles.formRail}`}
                onSubmit={search}
              >
                <div className={styles.formHeader}>
                  <div>
                    <p className={styles.kicker}>
                      {mode === "refill" ? "Know the name? Type it" : "Or type names"}
                    </p>
                    <h2>
                      {mode === "refill"
                        ? "What do you need to refill?"
                        : "Enter medicines"}
                    </h2>
                  </div>
                  {showTypeForm && mode !== "refill" && (
                    <button
                      type="button"
                      className={styles.hideToggle}
                      onClick={() => setShowTypeForm(false)}
                    >
                      Hide
                    </button>
                  )}
                </div>
                <p>
                  Type names manually or review text read from your photo.
                </p>
                <label htmlFor="prescription-names">
                  Medicine names & strengths <span>One per line · up to 12</span>
                </label>
                <textarea
                  id="prescription-names"
                  ref={namesInput}
                  value={names}
                  disabled={!!busy}
                  required
                  maxLength={1500}
                  rows={5}
                  onChange={(e) => {
                    setNames(e.target.value);
                    setResults(null);
                  }}
                  placeholder={
                    "e.g. Metformin 500mg\nInclude strength as prescribed"
                  }
                />
                <label htmlFor="prescription-area">
                  Town or county <span>Optional</span>
                </label>
                <div className={styles.location}>
                  <MapPin size={16} aria-hidden />
                  <input
                    id="prescription-area"
                    maxLength={100}
                    value={area}
                    disabled={!!busy}
                    onChange={(e) => {
                      setArea(e.target.value);
                      setResults(null);
                    }}
                    placeholder="Check across all areas"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!!busy}
                  className={styles.primary}
                >
                  {busy ? (
                    <Loader2 className="animate-spin" size={17} aria-hidden />
                  ) : (
                    <Search size={17} aria-hidden />
                  )}
                  {busy === "reading"
                    ? "Reading your photo…"
                    : busy === "searching"
                      ? "Checking availability…"
                      : "Find available medicines"}
                  <ArrowRight size={16} aria-hidden />
                </button>
              </form>
              </div>
            </div>
          </EditorialReveal>
          {feedback && (
            <UploadFeedback
              feedback={feedback}
              onAction={handleFeedbackAction}
            />
          )}
          {results && (
            <section className={styles.results}>
              <p className={styles.kicker}>YOUR AVAILABILITY CHECK</p>
              <h2 ref={resultHeading} tabIndex={-1}>
                {offer
                  ? "Here’s what we found for you."
                  : "Let’s keep looking."}
              </h2>
              <p className={styles.help}>
                These are pharmacy-reported listings. They are not reservations
                or approved substitutions; confirm the exact product and form
                with the pharmacist.
              </p>
              {results.some((r) => r.truncated) && (
                <p className={styles.notice}>
                  There are many matching listings. Add a town or a more
                  specific medicine name to narrow your search.
                </p>
              )}
              {offer ? (
                <article className={styles.offer}>
                  <div className={styles.offerHead}>
                    <span>
                      <Check size={14} aria-hidden />
                      {offer.lines.length} of {results.length} medicines listed
                      in stock
                    </span>
                    <p>Matched by coverage, then listed price.</p>
                  </div>
                  <ul className={styles.lines}>
                    {offer.lines.map((line) => (
                      <li key={line.requested}>
                        <div>
                          <span>YOU ASKED FOR {line.requested}</span>
                          <Link href={line.match.href}>
                            {line.match.name}
                            <ArrowUpRight size={14} aria-hidden />
                          </Link>
                          <small>
                            Listing updated {line.match.updatedAt.slice(0, 10)}
                          </small>
                        </div>
                        <strong>
                          KES {line.match.price.toLocaleString("en-KE")}
                        </strong>
                      </li>
                    ))}
                  </ul>
                  {offer.missing.length > 0 && (
                    <p className={styles.notice}>
                      <strong>Not included in this request:</strong>{" "}
                      {offer.missing.join(", ")}. These medicines weren’t
                      matched at this supplier. You can search them separately.
                    </p>
                  )}
                  <div className={styles.supplier}>
                    <div>
                      <span>SUPPLYING PHARMACY</span>
                      <strong>{offer.pharmacy.name}</strong>
                    </div>
                    <Link href={`/pharmacies/${offer.pharmacy.slug}`}>
                      About, contacts & directions{" "}
                      <ArrowUpRight size={15} aria-hidden />
                    </Link>
                  </div>
                  <button
                    className={styles.primary}
                    onClick={() => {
                      setRequest(offer);
                      window.scrollTo({ top: 0, behavior: "instant" });
                    }}
                  >
                    Continue with {offer.lines.length} available medicine
                    {offer.lines.length === 1 ? "" : "s"}
                    <ArrowRight size={16} aria-hidden />
                  </button>
                  <p className={styles.micro}>
                    Your request goes only to the supplying pharmacy shown
                    above. Stock is checked again when you submit.
                  </p>
                </article>
              ) : (
                <div className={pageStyles.empty}>
                  <PackageSearch size={34} aria-hidden />
                  <h3>No matching stock listings yet.</h3>
                  <p>
                    Try the exact name and strength, another area, or send this
                    prescription to a pharmacist. Nothing has been sent.
                  </p>
                  <div className={styles.emptyActions}>
                    <button
                      type="button"
                      className={pageStyles.primary}
                      onClick={() => {
                        setShowTypeForm(true);
                        requestAnimationFrame(() => namesInput.current?.focus());
                      }}
                    >
                      Edit names <ArrowRight size={16} aria-hidden />
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={openReferral}
                    >
                      Send to a pharmacist <ArrowRight size={16} aria-hidden />
                    </button>
                    <Link
                      href="/medicines?stock=all"
                      className={pageStyles.primary}
                    >
                      Explore medicines <ArrowRight size={16} aria-hidden />
                    </Link>
                  </div>
                </div>
              )}

              {splitPlan && splitPlan.offers.length > 1 && (
                <article className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                        <Split className="h-3.5 w-3.5" aria-hidden /> Multi-Pharmacy Split Fulfillment
                      </span>
                      <h4 className="mt-1.5 text-sm font-bold text-[var(--text-primary)]">
                        Fulfill {splitPlan.totalCovered} of {results.length} medicines across {splitPlan.offers.length} pharmacies
                      </h4>
                    </div>
                    <span className="clinical-num text-sm font-bold text-[var(--text-primary)]">
                      Total: KES {splitPlan.totalPrice.toLocaleString("en-KE")}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[var(--text-secondary)]">
                    When no single pharmacy has every medicine, our split coverage plan pairs your items with the closest pharmacies in stock.
                  </p>
                  <div className="mt-4 space-y-3">
                    {splitPlan.offers.map((planOffer, idx) => (
                      <div key={planOffer.pharmacy.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">Pharmacy #{idx + 1}</span>
                            <h5 className="text-sm font-bold text-[var(--text-primary)]">{planOffer.pharmacy.name}</h5>
                            <p className="text-xs text-[var(--text-secondary)]">
                              {[planOffer.pharmacy.city, planOffer.pharmacy.county].filter(Boolean).join(", ")}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setRequest(planOffer);
                              window.scrollTo({ top: 0, behavior: "instant" });
                            }}
                            className="inline-flex min-h-10 w-auto items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] sm:min-h-11 sm:px-4"
                          >
                            Request {planOffer.lines.length} med{planOffer.lines.length === 1 ? "" : "s"} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                          </button>
                        </div>
                        <ul className="mt-3 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-2 text-xs">
                          {planOffer.lines.map((l) => (
                            <li key={l.requested} className="flex items-center justify-between gap-2 py-1.5">
                              <span className="font-medium text-[var(--text-primary)]">{l.requested}</span>
                              <span className="clinical-num font-bold text-[var(--text-primary)]">KES {l.match.price.toLocaleString("en-KE")}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </article>
              )}

            </section>
          )}
          {(showReferral || (results && (!offer || offer.missing.length > 0))) && (
            <article
              ref={referralSection}
              className="mt-6 rounded-2xl border border-[var(--status-warning)] bg-[var(--status-warning-soft)] p-5 shadow-[var(--elev-1)] sm:p-6"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] text-[var(--status-warning)] border border-[var(--border-subtle)]">
                  <Building2 className="h-5 w-5" aria-hidden />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-base font-bold text-[var(--text-primary)]">
                    {results
                      ? "Missing medicines? Send this prescription to a pharmacist"
                      : "Keep going — a pharmacist can take this from here"}
                  </h4>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {uploadedPhoto
                      ? "Your photo goes with this request for pharmacist review."
                      : "Verified pharmacists check back-office stock or confirm with your doctor."}
                  </p>
                </div>
              </div>

              {referralFeedback && (
                <UploadFeedback
                  feedback={referralFeedback}
                  onAction={handleFeedbackAction}
                />
              )}

              {referralSuccess ? null : (
                <form onSubmit={handleReferralSubmit} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="referral-full-name" className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                        Your full name *
                      </label>
                      <input
                        id="referral-full-name"
                        name="fullName"
                        required
                        autoComplete="name"
                        value={referralName}
                        onChange={(e) => setReferralName(e.target.value)}
                        placeholder="e.g. Jane Kamau"
                        className="input-premium min-h-12 text-base md:text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="referral-phone" className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                        Phone number *
                      </label>
                      <input
                        id="referral-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        value={referralPhone}
                        onChange={(e) => setReferralPhone(e.target.value)}
                        onBlur={() => setReferralPhoneTouched(true)}
                        aria-invalid={referralPhoneInvalid ? "true" : undefined}
                        aria-describedby={referralPhoneInvalid ? "referral-phone-error" : "referral-phone-hint"}
                        placeholder="07XX XXX XXX"
                        className="input-premium min-h-12 text-base md:text-sm"
                      />
                      {referralPhoneInvalid ? (
                        <p id="referral-phone-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--status-danger)]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          Use a Kenyan mobile number like 0712 345 678.
                        </p>
                      ) : normalizedReferralPhone.ok ? (
                        <p id="referral-phone-hint" className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--status-success)]">
                          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          Will use <span className="clinical-num font-semibold">{normalizedReferralPhone.display}</span> ({normalizedReferralPhone.e164}).
                        </p>
                      ) : (
                        <p id="referral-phone-hint" className="mt-1.5 text-xs text-[var(--text-tertiary)]">
                          Used by the pharmacist to confirm stock only.
                        </p>
                      )}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="referral-pharmacy" className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                      Target Pharmacy *
                    </label>
                    <input
                      type="search"
                      inputMode="search"
                      value={pharmacyQuery}
                      onChange={(e) => setPharmacyQuery(e.target.value)}
                      placeholder="Filter pharmacies by name or town"
                      className="input-premium mb-2 min-h-12 text-base md:text-sm"
                      aria-label="Search pharmacies"
                    />
                    <select
                      id="referral-pharmacy"
                      name="pharmacySlug"
                      value={referralPharmacySlug}
                      onChange={(e) => setReferralPharmacySlug(e.target.value)}
                      className="input-premium min-h-12 text-base md:text-sm"
                      required
                    >
                      {filteredPharmacies.length > 0 ? (
                        filteredPharmacies.map((p) => (
                          <option key={p.id} value={p.slug}>
                            {p.name} ({p.city || "Kenya"}
                            {p.distanceKm != null ? ` · ${p.distanceKm.toFixed(1)} km` : ""})
                          </option>
                        ))
                      ) : (
                        <option value="">
                          {pharmacies.length ? "No pharmacies match that search" : "Nearby verified pharmacy"}
                        </option>
                      )}
                    </select>
                  </div>
                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={referralBusy}
                      className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] disabled:cursor-not-allowed disabled:border disabled:border-[var(--border-control)] disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)] sm:min-h-11 sm:w-auto"
                    >
                      {referralBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
                      {referralBusy ? "Submitting referral…" : "Submit prescription to pharmacy"}
                    </button>
                  </div>
                </form>
              )}
            </article>
          )}
        </>
      )}
      <nav className={styles.footer} aria-label="Continue exploring">
        <Link href="/medicines">
          Explore medicines <ArrowUpRight size={14} aria-hidden />
        </Link>
        <Link href="/services">
          Explore services <ArrowUpRight size={14} aria-hidden />
        </Link>
        <Link href="/portal/refills">
          My requests <ArrowUpRight size={14} aria-hidden />
        </Link>
      </nav>
    </div>
  );
}
