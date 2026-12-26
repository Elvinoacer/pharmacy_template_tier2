/* ============================================================
   Reusable building blocks used across /portal pages.

   IMPORTANT: this file intentionally has NO "use client" directive.
   These components render icons that are passed in as component
   references (e.g. `icon={FileText}`) from Server Components such
   as app/portal/page.tsx. React Server Components cannot serialize
   function/component values across the server -> client boundary,
   so these presentational pieces must stay server components too.
   Do not add "use client" here — if you need interactivity, create
   a separate client child component instead.
   ============================================================ */

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ComponentType<{ className?: string }>;
  accent?: "brand" | "accent" | "info" | "neutral";
}) {
  const accentClass =
    accent === "accent"
      ? "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]"
      : accent === "info"
        ? "bg-[var(--status-info-soft)] text-[var(--status-info)]"
        : accent === "neutral"
          ? "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]"
          : "bg-[var(--brand-soft)] text-[var(--brand-primary)]";

  return (
    <div className="card-stat min-w-0 p-4">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {label}
          </p>
          <p className="clinical-num mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {value}
          </p>
          {hint && (
            <p className="mt-1 break-words text-xs leading-snug text-[var(--text-tertiary)] sm:text-sm">
              {hint}
            </p>
          )}
        </div>
        {icon && (
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accentClass}`}
            aria-hidden="true"
          >
            {(() => {
              const Icon = icon;
              return <Icon className="h-5 w-5" />;
            })()}
          </span>
        )}
      </div>
    </div>
  );
}

export function Panel({
  title,
  description,
  children,
  action,
  className = "",
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`card-premium min-w-0 p-4 sm:p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            {title && (
              <h2 className="break-words text-base font-semibold text-[var(--text-primary)] sm:text-lg">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-0.5 break-words text-sm leading-relaxed text-[var(--text-secondary)]">
                {description}
              </p>
            )}
          </div>
          {action && <div className="min-w-0 shrink-0">{action}</div>}
        </div>
      )}
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function Badge({
  children,
  className = "",
  icon,
}: {
  children: React.ReactNode;
  className?: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  const Icon = icon;
  return (
    <span className={`badge ${className}`}>
      {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
      {children}
    </span>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-control)] bg-[var(--bg-surface-subtle)] px-4 py-8 text-center sm:px-6 sm:py-10">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <p className="mt-3 break-words text-base font-semibold text-[var(--text-primary)]">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm break-words text-sm leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      )}
      {action && <div className="mt-4 w-full sm:w-auto">{action}</div>}
    </div>
  );
}
