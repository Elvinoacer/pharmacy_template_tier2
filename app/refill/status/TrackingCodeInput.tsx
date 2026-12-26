"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

/**
 * Cleans pasted tracking links, signed tokens, or RF-reference codes:
 * - Extracts `?token=` if the user pastes the full SMS/WhatsApp link.
 * - Trims surrounding whitespace on all inputs.
 * - Uppercases short reference codes (e.g. `rf-abc1234567` → `RF-ABC1234567`).
 */
function normalizeTrackingInput(raw: string): { value: string; isReferenceCode: boolean } {
  const trimmed = raw.trim();
  if (!trimmed) return { value: "", isReferenceCode: false };

  if (trimmed.includes("token=")) {
    try {
      const url = new URL(trimmed.startsWith("http") ? trimmed : `https://afyvia.local${trimmed.startsWith("/") ? "" : "/"}${trimmed}`);
      const tokenParam = url.searchParams.get("token")?.trim();
      if (tokenParam) return { value: tokenParam, isReferenceCode: false };
    } catch {
      const match = trimmed.match(/[?&]token=([^&\s]+)/);
      if (match?.[1]) {
        return { value: decodeURIComponent(match[1]).trim(), isReferenceCode: false };
      }
    }
  }

  const compact = trimmed.replace(/\s+/g, "");
  if (/^rf[-_]?[a-z0-9]{4,16}$/i.test(compact)) {
    return { value: compact.toUpperCase(), isReferenceCode: true };
  }

  return { value: compact, isReferenceCode: false };
}

export function TrackingCodeInput({ initialValue = "" }: { initialValue?: string }) {
  const router = useRouter();
  const [raw, setRaw] = useState(initialValue);
  const [hint, setHint] = useState<string | null>(null);

  function handleChange(next: string) {
    // Auto-trim leading space and uppercase reference codes live without corrupting base64/HMAC tokens
    const trimmedStart = next.replace(/^\s+/, "");
    if (/^rf[-_]?[a-z0-9]*$/i.test(trimmedStart.trim()) && trimmedStart.trim().length <= 16) {
      setRaw(trimmedStart.trim().toUpperCase());
    } else {
      setRaw(trimmedStart);
    }
    if (hint) setHint(null);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { value, isReferenceCode } = normalizeTrackingInput(raw);
    if (!value) {
      setHint("Paste your tracking link or enter your tracking code.");
      return;
    }
    if (isReferenceCode) {
      setHint(
        `Reference ${value} confirmed. For privacy, open the full tracking link from your confirmation message or sign in to view status.`,
      );
      return;
    }
    router.push(`/refill/status?token=${encodeURIComponent(value)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-2.5">
      <label
        htmlFor="refill-tracking-input"
        className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]"
      >
        Have a tracking link or code?
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]"
            aria-hidden="true"
          />
          <input
            id="refill-tracking-input"
            type="text"
            value={raw}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={() => {
              const cleaned = normalizeTrackingInput(raw);
              if (cleaned.value) setRaw(cleaned.value);
            }}
            placeholder="Paste tracking link or RF-CODE"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="input-premium min-h-12 w-full pl-10 text-base md:text-sm"
          />
        </div>
        <button
          type="submit"
          className="btn-primary min-h-12 shrink-0 px-5 text-sm"
        >
          Check status <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {hint && (
        <p role="status" className="text-xs leading-5 text-[var(--text-secondary)]">
          {hint}
        </p>
      )}
    </form>
  );
}
