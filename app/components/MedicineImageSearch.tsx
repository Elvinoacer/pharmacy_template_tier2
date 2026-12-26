"use client";

import Link from "next/link";
import { useTenantHref } from "./TenantLink";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
  type ChangeEvent,
} from "react";
import {
  Camera,
  ImagePlus,
  Loader2,
  MessageCircle,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import {
  MedicineCatalogGrid,
  type MedicineCatalogItem,
} from "@/app/components/MedicineCatalogCard";
import { UploadFeedback } from "@/app/components/prescription/UploadFeedback";
import {
  packPhotoFeedback,
  type UploadFeedbackModel,
} from "@/app/lib/prescription-upload-feedback";
import { platform } from "@/app/lib/data";

type MatchItem = MedicineCatalogItem & {
  matchScore: number;
  matchLabel: string;
};

type Identified = {
  name: string;
  genericName: string | null;
  brandName: string | null;
  strength: string | null;
  confidence: number;
};

type ApiOk = {
  ok: true;
  identified: Identified[];
  summary: string;
  matches: MatchItem[];
  tips: string[];
  contactHint: boolean;
};

type ApiErr = {
  ok: false;
  error?: string;
  message: string;
};

type Phase = "idle" | "preview" | "reading" | "shelves" | "done" | "error";

const STAGE_COPY: Record<"reading" | "shelves", string[]> = {
  reading: [
    "Taking a careful look at the pack…",
    "Reading the label like a friendly pharmacist…",
    "Spotting the name on the foil…",
  ],
  shelves: [
    "Checking what we actually stock…",
    "Matching against our live shelves…",
    "Pulling real prices and availability…",
  ],
};

function pickStage(phase: "reading" | "shelves") {
  const list = STAGE_COPY[phase];
  return list[Math.floor(Math.random() * list.length)] || list[0];
}

export default function MedicineImageSearch({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const contactHref = useTenantHref("/contact");
  const refillHref = useTenantHref("/refill");
  const inputId = useId();
  const cameraId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const [dragging, setDragging] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [stageLine, setStageLine] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<UploadFeedbackModel | null>(null);
  const [result, setResult] = useState<ApiOk | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const reset = useCallback(() => {
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setFile(null);
    setPhase("idle");
    setError(null);
    setFeedback(null);
    setResult(null);
    setStageLine("");
    if (fileRef.current) fileRef.current.value = "";
    if (cameraRef.current) cameraRef.current.value = "";
  }, []);

  const acceptFile = useCallback((next: File | null | undefined) => {
    if (!next) return;
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(next);
    });
    setFile(next);
    setPhase("preview");
    setError(null);
    setFeedback(null);
    setResult(null);
    onOpenChange(true);
  }, [onOpenChange]);

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    acceptFile(e.target.files?.[0]);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    acceptFile(e.dataTransfer.files?.[0]);
  };

  const runSearch = async () => {
    if (!file) return;
    setError(null);
    setFeedback(null);
    setResult(null);
    setPhase("reading");
    setStageLine(pickStage("reading"));

    const form = new FormData();
    form.append("image", file);

    const shelvesTimer = window.setTimeout(() => {
      setPhase("shelves");
      setStageLine(pickStage("shelves"));
    }, 900);

    try {
      const res = await fetch("/api/medicines/image-search", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as ApiOk | ApiErr;
      window.clearTimeout(shelvesTimer);

      if (!res.ok || !data.ok) {
        const code =
          !data.ok && "error" in data && data.error
            ? data.error
            : "search_failed";
        setError(null);
        setFeedback(packPhotoFeedback({ code }));
        setPhase("error");
        return;
      }

      setResult(data);
      setPhase("done");
      requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch {
      window.clearTimeout(shelvesTimer);
      setError(null);
      setFeedback(packPhotoFeedback({ code: "search_failed" }));
      setPhase("error");
    }
  };

  const badges =
    result?.matches.reduce<Record<string, string>>((acc, m) => {
      acc[m.id] = m.matchLabel;
      return acc;
    }, {}) ?? {};

  const busy = phase === "reading" || phase === "shelves";

  return (
    <div className="mb-6">
      {!open && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          className="group flex w-full items-center gap-3 rounded-2xl border border-dashed border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-3 text-left shadow-sm transition hover:border-[var(--brand-primary)] hover:shadow-md"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-[var(--brand-on-primary)] shadow-sm transition group-hover:scale-105">
            <Camera size={20} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
              <Search size={14} className="text-[var(--accent-warm)]" aria-hidden />
              Snap a pack — we’ll check our shelves
            </span>
            <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">
              Upload or take a photo of a medicine label. AI reads it, then we match real stock.
            </span>
          </span>
          <span className="hidden shrink-0 rounded-full bg-[var(--brand-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--brand-on-primary)] sm:inline">
            Try photo search
          </span>
        </button>
      )}

      {open && (
        <div className="animate-fade-up overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm">
          <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 sm:px-5">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                <Search size={16} className="text-[var(--accent-warm)]" aria-hidden />
                Photo medicine search
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Same catalogue cards as below — just found by looking at your pack.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                reset();
                onOpenChange(false);
              }}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:bg-[var(--brand-soft)] hover:text-[var(--text-primary)]"
              aria-label="Close photo search"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-4 sm:p-5">
            <input
              ref={fileRef}
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={onFileChange}
            />
            <input
              ref={cameraRef}
              id={cameraId}
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={onFileChange}
            />

            {!previewUrl ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-10 text-center transition ${
                  dragging
                    ? "border-[var(--brand-primary)] bg-[var(--brand-soft)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface-subtle)]"
                }`}
              >
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-[var(--elev-1)]">
                  <ImagePlus size={28} aria-hidden />
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Drop a pack photo here
                </p>
                <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">
                  Front of box, blister, or bottle label works best. JPEG, PNG, or WebP · up to 5&nbsp;MB.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                  <label
                    htmlFor={inputId}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--brand-primary)] min-h-11 px-4 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)]"
                  >
                    <ImagePlus size={14} aria-hidden />
                    Choose photo
                  </label>
                  <label
                    htmlFor={cameraId}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] min-h-11 px-4 py-2 text-sm font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--brand-soft)]"
                  >
                    <Camera size={14} aria-hidden />
                    Use camera
                  </label>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
                <div className="relative mx-auto aspect-square w-40 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] sm:mx-0">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                  <img
                    src={previewUrl}
                    alt="Medicine pack preview"
                    className="h-full w-full object-cover"
                  />
                  {busy && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b0f14]/75 p-3 text-center">
                      <Loader2 className="mb-2 h-7 w-7 animate-spin text-white" />
                      <p className="text-xs font-medium leading-snug text-white">
                        {stageLine}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-center">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {phase === "preview" && "Looking sharp — ready when you are"}
                    {phase === "reading" && stageLine}
                    {phase === "shelves" && stageLine}
                    {phase === "done" && "Here’s what we found on our shelves"}
                    {phase === "error" && "Let’s try a different angle"}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {file?.name} ·{" "}
                    {file ? `${(file.size / 1024).toFixed(0)} KB` : ""}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {(phase === "preview" || phase === "error") && (
                      <button
                        type="button"
                        onClick={runSearch}
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] min-h-11 px-4 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] disabled:opacity-60"
                      >
                        <Search size={14} aria-hidden />
                        Analyse &amp; match stock
                      </button>
                    )}
                    {phase === "done" && (
                      <button
                        type="button"
                        onClick={runSearch}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] min-h-11 px-4 py-2 text-sm font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--brand-soft)]"
                      >
                        <RefreshCw size={14} aria-hidden />
                        Search again
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={reset}
                      disabled={busy}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] min-h-11 px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-subtle)] disabled:opacity-60"
                    >
                      Clear photo
                    </button>
                    <label
                      htmlFor={inputId}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] min-h-11 px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-subtle)] ${busy ? "pointer-events-none opacity-60" : ""}`}
                    >
                      Swap photo
                    </label>
                  </div>
                </div>
              </div>
            )}

            {feedback && (
              <UploadFeedback
                feedback={feedback}
                onAction={(id) => {
                  if (id === "retry_pack") void runSearch();
                  if (id === "retry_photo") fileRef.current?.click();
                  if (id === "focus_names") onOpenChange(false);
                }}
              />
            )}
            {error && !feedback && (
              <p
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
                role="alert"
              >
                {error}
              </p>
            )}

            {result && phase === "done" && (
              <div ref={resultsRef} className="mt-6 animate-fade-up">
                <div className="mb-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] px-4 py-3">
                  <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                    {result.summary}
                  </p>
                  {result.identified.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {result.identified.map((id, i) => (
                        <span
                          key={`${id.name}-${i}`}
                          className="rounded-full bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--brand-primary)] shadow-sm"
                        >
                          {id.name}
                          {id.strength ? ` · ${id.strength}` : ""}
                          {id.confidence > 0
                            ? ` · ${Math.round(id.confidence * 100)}%`
                            : ""}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {result.matches.length > 0 ? (
                  <>
                    <h3
                      className="mb-3 text-lg font-semibold text-[var(--text-primary)]"
                      style={{ fontFamily: "var(--font-display), serif" }}
                    >
                      Matches from your photo ({result.matches.length})
                    </h3>
                    <MedicineCatalogGrid items={result.matches} badges={badges} />
                  </>
                ) : (
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-6 text-center">
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      No public catalogue match just yet
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      That doesn’t always mean we don’t have it — some items stay behind the counter.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <Link
                        href={contactHref}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] min-h-11 px-4 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)]"
                      >
                        Contact us
                      </Link>
                      <a
                        href={platform.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] min-h-11 px-4 py-2 text-sm font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--brand-soft)]"
                      >
                        <MessageCircle size={14} aria-hidden />
                        WhatsApp
                      </a>
                      <Link
                        href="/prescription"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] min-h-11 px-4 py-2 text-sm font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--brand-soft)]"
                      >
                        Upload a prescription
                      </Link>
                      <Link
                        href={refillHref}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] min-h-11 px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-subtle)]"
                      >
                        Request a refill
                      </Link>
                    </div>
                  </div>
                )}

                {result.tips.length > 0 && (
                  <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-[var(--text-secondary)]">
                    {result.tips.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
