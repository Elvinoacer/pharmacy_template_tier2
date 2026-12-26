"use client";

import { useId, useMemo, useState } from "react";
import { Check, Eye, EyeOff, X } from "lucide-react";
import { evaluatePassword, type PasswordCheckResult } from "@/app/lib/password";

type Props = {
  label: string;
  name: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  /** Optional controlled value (when omitted, PasswordField manages its own state). */
  value?: string;
  /** Optional controlled change handler. */
  onChange?: (value: string) => void;
  /** Show live requirement checklist (register / reset only — never on sign-in). */
  showRequirements?: boolean;
  /** When set, live-compares this field's value against the original password. */
  matchValue?: string;
  onValueChange?: (value: string, check: PasswordCheckResult) => void;
  className?: string;
};

function strengthMeta(score: number, hasInput: boolean) {
  if (!hasInput) {
    return { label: "Optional strength guide", bar: "bg-[var(--border-subtle)]", text: "text-[var(--text-tertiary)]" };
  }
  if (score < 0.4) {
    return { label: "Weak", bar: "bg-[var(--status-danger)]", text: "text-[var(--status-danger)]" };
  }
  if (score < 0.8) {
    return { label: "Fair", bar: "bg-[var(--status-warning)]", text: "text-[var(--status-warning)]" };
  }
  if (score < 1) {
    return { label: "Good", bar: "bg-[var(--status-info)]", text: "text-[var(--status-info)]" };
  }
  return { label: "Strong", bar: "bg-[var(--status-success)]", text: "text-[var(--status-success)]" };
}

export default function PasswordField({
  label,
  name,
  required,
  autoComplete = "current-password",
  placeholder,
  value: controlledValue,
  onChange,
  showRequirements = false,
  matchValue,
  onValueChange,
  className,
}: Props) {
  const id = useId();
  const listId = `${id}-reqs`;
  const [internalValue, setInternalValue] = useState("");
  const [visible, setVisible] = useState(false);

  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : internalValue;

  const check = useMemo(() => evaluatePassword(value), [value]);
  const strength = strengthMeta(check.score, value.length > 0);
  const mismatch =
    typeof matchValue === "string" && matchValue.length > 0 && value.length > 0 && value !== matchValue;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
        {label}
        {required ? <span className="sr-only"> (required)</span> : null}
      </label>

      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          required={required}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          aria-describedby={showRequirements ? listId : undefined}
          aria-invalid={mismatch || undefined}
          onChange={(e) => {
            const next = e.target.value;
            if (!isControlled) setInternalValue(next);
            onChange?.(next);
            onValueChange?.(next, evaluatePassword(next));
          }}
          className={`min-h-12 w-full rounded-[var(--radius-md)] border bg-[var(--bg-surface)] px-4 py-3 pr-14 text-base text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-tertiary)] focus:ring-2 sm:text-sm ${
            mismatch
              ? "border-[var(--status-danger)] focus:border-[var(--status-danger)] focus:ring-[color-mix(in_srgb,var(--status-danger)_22%,transparent)]"
              : "border-[var(--border-control)] focus:border-[var(--border-focus)] focus:ring-[color-mix(in_srgb,var(--border-focus)_22%,transparent)]"
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>

      {showRequirements && (
        <div id={listId} className="mt-2.5 space-y-2" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
              <div
                className={`h-full rounded-full transition-all duration-200 ${strength.bar}`}
                style={{ width: `${Math.max(value ? 12 : 0, check.score * 100)}%` }}
              />
            </div>
            <span className={`shrink-0 text-xs font-medium tabular-nums ${strength.text}`}>
              {strength.label}
              {value ? ` · ${check.passed}/${check.total}` : ""}
            </span>
          </div>

          <ul className="grid gap-1.5 sm:grid-cols-2">
            {check.rules.map((rule) => (
              <li
                key={rule.id}
                className={`flex items-center gap-2 rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs transition-colors ${
                  rule.met
                    ? "border-[color-mix(in_srgb,var(--status-success)_30%,transparent)] bg-[var(--status-success-soft)] text-[var(--status-success)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors ${
                    rule.met
                      ? "bg-[var(--status-success)] text-[var(--brand-on-primary)]"
                      : "border border-[var(--border-control)] bg-[var(--bg-surface)]"
                  }`}
                >
                  {rule.met ? <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" /> : null}
                </span>
                <span className={rule.met ? "font-medium" : ""}>{rule.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {typeof matchValue === "string" && matchValue.length > 0 && value.length > 0 && (
        <p
          className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${
            mismatch ? "text-[var(--status-danger)]" : "text-[var(--status-success)]"
          }`}
          aria-live="polite"
        >
          {mismatch ? (
            <>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Passwords do not match
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Passwords match
            </>
          )}
        </p>
      )}
    </div>
  );
}
