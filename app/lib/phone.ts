export type NormalizedKenyaPhone = {
  ok: boolean;
  e164: string;
  mpesa: string;
  display: string;
};

/**
 * Pure client+server Kenya mobile phone normalizer.
 *
 * Accepts common local and international representations:
 * - `07XXXXXXXX` / `01XXXXXXXX`
 * - `7XXXXXXXX` / `1XXXXXXXX`
 * - `2547XXXXXXXX` / `2541XXXXXXXX`
 * - `+2547XXXXXXXX` / `+2541XXXXXXXX`
 * - `002547XXXXXXXX` / `002541XXXXXXXX`
 * - Common typos like `25407...`, `+25407...`, `25401...`, `+25401...`
 *
 * Strips spaces, dashes, parentheses, and dots before validation.
 */
export function normalizeKenyaPhone(raw: string): NormalizedKenyaPhone {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) {
    return { ok: false, e164: "", mpesa: "", display: "" };
  }

  const compact = trimmed.replace(/[\s\-().]+/g, "");
  const hadPlus = compact.startsWith("+");
  let digits = hadPlus ? compact.slice(1) : compact;

  if (!digits || !/^\d+$/.test(digits)) {
    return { ok: false, e164: "", mpesa: "", display: trimmed };
  }

  if (!hadPlus && digits.startsWith("00254")) {
    digits = digits.slice(2);
  }

  let nsn = "";
  if (digits.startsWith("2540") && digits.length === 13) {
    nsn = digits.slice(4);
  } else if (digits.startsWith("254") && digits.length === 12) {
    nsn = digits.slice(3);
  } else if (digits.startsWith("0") && digits.length === 10 && !hadPlus) {
    nsn = digits.slice(1);
  } else if (digits.length === 9 && !hadPlus) {
    nsn = digits;
  }

  if (!/^[17]\d{8}$/.test(nsn)) {
    return { ok: false, e164: "", mpesa: "", display: trimmed };
  }

  return {
    ok: true,
    e164: `+254${nsn}`,
    mpesa: `254${nsn}`,
    display: `0${nsn.slice(0, 3)} ${nsn.slice(3, 6)} ${nsn.slice(6, 9)}`,
  };
}

/**
 * Formats a Kenyan mobile number for clean UI display (`07XX XXX XXX`).
 * Falls back to the trimmed raw string when the input is not a valid mobile number.
 */
export function formatKenyaPhoneDisplay(raw: string): string {
  return normalizeKenyaPhone(raw).display;
}

/**
 * Returns the trailing 9 digits of a Kenyan mobile number for rate-limiting
 * or fuzzy matching across `07...`, `+2547...`, and `2547...` representations.
 */
export function kenyaPhoneLast9(raw: string): string {
  const normalized = normalizeKenyaPhone(raw);
  if (normalized.ok) return normalized.mpesa.slice(-9);
  return String(raw ?? "").replace(/\D/g, "").slice(-9);
}
