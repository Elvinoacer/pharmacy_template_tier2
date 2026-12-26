import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

const labelClass = "mb-1.5 block text-sm font-semibold text-[var(--text-primary)]";
const inputClass =
  "min-h-12 w-full min-w-0 rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-3 text-base text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-tertiary)] focus:border-[var(--border-focus)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--border-focus)_22%,transparent)] disabled:cursor-not-allowed disabled:border-[var(--border-subtle)] disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)] disabled:opacity-100 sm:px-4 sm:text-sm";

export function FieldLabel({
  htmlFor,
  children,
  required,
}: {
  htmlFor: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className={labelClass}>
      {children}
      {required && <span className="text-[var(--status-danger)]"> *</span>}
    </label>
  );
}

export function TextInput({
  label,
  id,
  required,
  ...props
}: { label: string; id: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="min-w-0">
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <input id={id} name={id} required={required} className={inputClass} {...props} />
    </div>
  );
}

export function TextArea({
  label,
  id,
  required,
  rows = 4,
  ...props
}: { label: string; id: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="min-w-0">
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <textarea id={id} name={id} required={required} rows={rows} className={`${inputClass} resize-y`} {...props} />
    </div>
  );
}

export function SelectInput({
  label,
  id,
  required,
  children,
  ...props
}: { label: string; id: string; required?: boolean; children: React.ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="min-w-0">
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <select id={id} name={id} required={required} className={inputClass} {...props}>
        {children}
      </select>
    </div>
  );
}

export function FormSuccess({
  title,
  message,
  actions,
}: {
  title: string;
  message: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-center shadow-[var(--elev-1)] sm:p-8">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--status-success-soft)] text-[var(--status-success)] sm:h-14 sm:w-14">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M5 12l5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2
        className="mt-4 text-xl font-semibold text-[var(--text-primary)] sm:text-2xl"
        style={{ fontFamily: "var(--font-display), serif" }}
      >
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">{message}</p>
      {actions && <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">{actions}</div>}
    </div>
  );
}

export { inputClass };
