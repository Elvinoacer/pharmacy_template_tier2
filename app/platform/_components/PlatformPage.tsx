export function PlatformPage({
  title,
  description,
  eyebrow,
  actions,
  children,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0">
          {eyebrow ? (
            <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="text-[clamp(1.375rem,2.4vw,1.875rem)] font-bold tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)]">
            {title}
          </h1>
          {description ? (
            <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--text-secondary)]">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      <div className="mt-5 sm:mt-6">{children}</div>
    </div>
  );
}

export function PlatformSection({
  title,
  description,
  action,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      <div className="mb-3 flex flex-col gap-2 sm:mb-4 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)] sm:text-lg">{title}</h2>
          {description ? (
            <p className="mt-1 max-w-2xl text-sm leading-5 text-[var(--text-secondary)]">{description}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function PlatformStat({
  label,
  value,
  detail,
  tone = "default",
}: {
  label: string;
  value: React.ReactNode;
  detail?: React.ReactNode;
  tone?: "default" | "success" | "warning" | "danger";
}) {
  const toneClass = {
    default: "text-[var(--brand-primary)]",
    success: "text-[var(--status-success)]",
    warning: "text-[var(--status-warning)]",
    danger: "text-[var(--status-danger)]",
  }[tone];

  return (
    <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--elev-1)] transition-[border-color] duration-150 afyvia-hover-card sm:p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
        {label}
      </p>
      <p className={`mt-1.5 truncate text-xl font-bold tracking-tight tabular-nums sm:text-2xl ${toneClass}`}>{value}</p>
      {detail ? <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">{detail}</p> : null}
    </div>
  );
}

export function PlatformTable({
  headers,
  rows,
  empty,
}: {
  headers: string[];
  rows: Array<Array<React.ReactNode>>;
  empty: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-control)] bg-[var(--bg-surface-subtle)] px-4 py-9 text-center text-sm text-[var(--text-secondary)] sm:px-5 sm:py-10">
        {empty}
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-3 md:hidden">
        {rows.map((row, i) => (
          <article
            key={i}
            className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--elev-1)]"
          >
            {row.map((cell, j) => (
              <div
                key={j}
                className={`min-w-0 ${j === 0 ? "pb-3" : "grid grid-cols-[minmax(5.75rem,0.38fr)_minmax(0,1fr)] gap-3 border-t border-[var(--border-subtle)] py-2.5 last:pb-0"}`}
              >
                {j === 0 ? (
                  <>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
                      {headers[j]}
                    </p>
                    <div className="min-w-0 break-words text-sm font-semibold text-[var(--text-primary)]">{cell}</div>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-semibold uppercase tracking-[0.03em] text-[var(--text-tertiary)]">
                      {headers[j]}
                    </p>
                    <div className="min-w-0 break-words text-right text-sm leading-5 text-[var(--text-primary)] tabular-nums">{cell}</div>
                  </>
                )}
              </div>
            ))}
          </article>
        ))}
      </div>

      <div className="afyvia-scroll-x hidden overflow-x-auto overscroll-x-contain rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)] md:block">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-[var(--bg-surface-subtle)] text-xs uppercase tracking-[0.04em] text-[var(--text-secondary)]">
            <tr>
              {headers.map((h, idx) => (
                <th
                  key={h}
                  className={`whitespace-nowrap px-4 py-3 font-semibold ${idx === 0 ? "afyvia-sticky-col" : ""}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className="border-t border-[var(--border-subtle)] transition-colors duration-150 [@media(hover:hover)]:hover:bg-[var(--brand-soft)]"
              >
                {row.map((cell, j) => (
                  <td
                    key={j}
                    className={`max-w-[28rem] px-4 py-3 align-top text-[var(--text-primary)] tabular-nums ${j === 0 ? "afyvia-sticky-col" : ""}`}
                  >
                    <div className="min-w-0 break-words">{cell}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
