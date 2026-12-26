import React from "react";

export function AdminCard({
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
  accent?: "ai" | "accent" | "info" | "danger" | "neutral";
}) {
  const accentClass =
    accent === "accent"
      ? "border border-[var(--status-warning)]/20 bg-[var(--status-warning-soft)] text-[var(--status-warning)]"
      : accent === "info"
        ? "border border-[var(--status-info)]/20 bg-[var(--status-info-soft)] text-[var(--status-info)]"
        : accent === "danger"
          ? "border border-[var(--status-danger)]/20 bg-[var(--status-danger-soft)] text-[var(--status-danger)]"
          : accent === "neutral"
            ? "border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]"
            : "border border-[var(--brand-primary)]/20 bg-[var(--brand-soft)] text-[var(--brand-primary)]";

  return (
    <div className="admin-stat group h-full min-w-0 overflow-hidden transition-[border-color,box-shadow] duration-150 afyvia-hover-card">
      <div className="flex h-full items-start justify-between gap-2.5 sm:gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold leading-4 tracking-[0.02em] text-[var(--admin-text-muted)] sm:text-sm">{label}</p>
          <p className="mt-1.5 break-words text-xl font-bold leading-tight tracking-tight text-[var(--admin-text)] tabular-nums sm:mt-2 sm:text-2xl lg:text-3xl">{value}</p>
          {hint && <p className="mt-1 break-words text-xs leading-5 text-[var(--admin-text-soft)] sm:text-sm">{hint}</p>}
        </div>
        {icon && (
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${accentClass} sm:h-10 sm:w-10`}>
            {(() => {
              const Icon = icon;
              return <Icon className="h-4 w-4 sm:h-5 sm:w-5" />;
            })()}
          </span>
        )}
      </div>
    </div>
  );
}

export function AdminPanel({
  title,
  description,
  children,
  action,
  className = "",
  id,
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`admin-card min-w-0 overflow-hidden p-4 sm:p-5 lg:p-6 ${className}`}>
      {(title || action) && (
        <div className="admin-panel-heading flex min-w-0 flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            {title && <h2 className="break-words text-base font-semibold leading-6 text-[var(--admin-text)]">{title}</h2>}
            {description && <p className="mt-1 break-words text-sm leading-5 text-[var(--admin-text-muted)]">{description}</p>}
          </div>
          {action && <div className="w-full shrink-0 sm:w-auto">{action}</div>}
        </div>
      )}
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function AdminBadge({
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
      {Icon && <Icon className="h-3 w-3 shrink-0" />}
      {children}
    </span>
  );
}

export function AdminEmptyState({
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
    <div className="admin-empty rounded-2xl border border-dashed border-[var(--border-control)] bg-[var(--bg-surface-subtle)] px-4 py-7 text-center sm:px-6 sm:py-9">
      <span className="admin-icon-well mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-3 text-sm font-semibold text-[var(--admin-text)]">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-sm text-sm leading-5 text-[var(--admin-text-muted)]">{description}</p>}
      {action && <div className="mt-4 flex flex-wrap items-center justify-center gap-2">{action}</div>}
    </div>
  );
}
