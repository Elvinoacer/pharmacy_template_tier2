import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/app/lib/cn";

export interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="text-xs font-semibold tracking-wide text-[var(--text-secondary)]"
      >
        {label}
        {required && (
          <span className="ml-0.5 text-[var(--status-danger)]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-[var(--status-danger)]">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-[var(--text-tertiary)]">{hint}</p>
      ) : null}
    </div>
  );
}

const CONTROL_BASE = cn(
  "afyvia-field-control afyvia-focus-ring w-full min-w-0 rounded-[var(--radius-md)]",
  "border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2.5 shadow-[var(--specular-top)]",
  "text-base md:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]",
  "transition-[border-color,box-shadow,background-color] duration-200 ease-[var(--ease-out-ui)]",
  "[@media(hover:hover)]:hover:border-[var(--text-secondary)]",
  "focus:border-[var(--brand-primary)] focus:shadow-[0_0_0_3px_var(--brand-soft)]",
  "disabled:cursor-not-allowed disabled:opacity-55",
);

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({ invalid, className, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(
        CONTROL_BASE,
        "min-h-12 md:min-h-11",
        invalid && "border-[var(--status-danger)] focus:border-[var(--status-danger)]",
        className,
      )}
      {...props}
    />
  );
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function Select({ invalid, className, children, ...props }: SelectProps) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={cn(
        CONTROL_BASE,
        "min-h-12 md:min-h-11 cursor-pointer",
        invalid && "border-[var(--status-danger)] focus:border-[var(--status-danger)]",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function Textarea({ invalid, className, ...props }: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(
        CONTROL_BASE,
        "min-h-24 resize-y leading-relaxed",
        invalid && "border-[var(--status-danger)] focus:border-[var(--status-danger)]",
        className,
      )}
      {...props}
    />
  );
}
