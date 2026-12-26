"use client";

/**
 * Searchable, paginated customer picker.
 *
 * Replaces the brittle `<select>` dropdowns that break with 100+ customers.
 * - Customers are loaded via an API route (server-side filtered by role).
 * - The dropdown is debounced-searchable by name, email, or phone.
 * - Same-name customers are disambiguated by email.
 *
 * Used in: LoyaltyForm, ReminderForm, AdminMessageForm (anywhere we pick a customer).
 */

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";

export type CustomerOption = {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  points?: number;
};

export function CustomerPicker({
  name = "customerId",
  value,
  onChange,
  placeholder = "Search customer by name, email, or phone…",
  variant = "admin",
  required,
}: {
  name?: string;
  value?: string;
  onChange?: (customerId: string) => void;
  placeholder?: string;
  variant?: "admin" | "portal";
  required?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<CustomerOption[]>([]);
  const [selected, setSelected] = useState<CustomerOption | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Controlled value is authoritative. A cached customer from a previous value
  // is never rendered while the new record is being resolved.
  const displayedSelection = value && selected?.id === value ? selected : null;

  // Click-outside to close.
  useEffect(() => {
    const onDoc = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  // Debounced search.
  useEffect(() => {
    if (!open) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const url = `/api/customers/search?q=${encodeURIComponent(query)}`;
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) {
          setOptions([]);
          return;
        }
        const payload = (await response.json()) as { customers?: CustomerOption[] };
        setOptions(payload.customers ?? []);
      } catch {
        setOptions([]);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [open, query]);

  // Resolve the currently-selected customer's display name when value is set externally.
  useEffect(() => {
    if (!value || selected?.id === value) return;

    let cancelled = false;
    fetch(`/api/customers/search?id=${encodeURIComponent(value)}`, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { customer?: CustomerOption } | null) => {
        if (!cancelled && payload?.customer?.id === value) {
          setSelected(payload.customer);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selected?.id, value]);

  const inputCls =
    variant === "admin"
      ? "input-admin pl-9 pr-16"
      : "input-premium pl-9 pr-16";

  return (
    <div ref={ref} className="relative min-w-0">
      <input type="hidden" name={name} value={value || ""} required={required} />
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className={`${inputCls} relative min-h-12 w-full cursor-pointer text-left md:min-h-11`}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]"
        />
        <span className={displayedSelection ? "block truncate text-[var(--text-primary)]" : "block truncate text-[var(--text-tertiary)]"}>
          {displayedSelection ? (
            <>
              <strong className="font-semibold">{displayedSelection.fullName}</strong>
              <span className="ml-1 text-xs text-[var(--text-secondary)]">· {displayedSelection.email}</span>
              {typeof displayedSelection.points === "number" && (
                <span className="ml-1 text-xs text-[var(--text-secondary)] tabular-nums">· {displayedSelection.points} pts</span>
              )}
            </>
          ) : (
            placeholder
          )}
        </span>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]"
        />
      </button>

      {open && (
        <div
          className="absolute z-50 mt-1 w-full overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] shadow-[var(--elev-3)]"
        >
          <div className="border-b border-[var(--border-subtle)] p-2">
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Type to search…"
              inputMode="search"
              className="min-h-11 w-full rounded-lg border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 py-2 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)] focus-visible:border-[var(--brand-primary)] md:text-sm"
            />
          </div>
          <ul role="listbox" className="max-h-64 overflow-y-auto">
            {loading && (
              <li className="px-3 py-3 text-xs text-[var(--text-secondary)]">Searching…</li>
            )}
            {!loading && options.length === 0 && (
              <li className="px-3 py-3 text-xs text-[var(--text-secondary)]">
                {query ? "No customers match your search." : "Type to search customers."}
              </li>
            )}
            {!loading &&
              options.map((customer) => (
                <li key={customer.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(customer);
                      setOpen(false);
                      onChange?.(customer.id);
                    }}
                    className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm text-[var(--text-primary)] transition [@media(hover:hover)]:hover:bg-[var(--brand-soft)]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{customer.fullName}</span>
                      <span className="block truncate text-xs text-[var(--text-tertiary)]">
                        {customer.email}
                        {customer.phone ? ` · ${customer.phone}` : ""}
                      </span>
                    </span>
                    {typeof customer.points === "number" && (
                      <span className="shrink-0 text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                        {customer.points} pts
                      </span>
                    )}
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}

      {displayedSelection && (
        <button
          type="button"
          onClick={() => {
            setSelected(null);
            onChange?.("");
          }}
          className="absolute right-8 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-tertiary)] [@media(hover:hover)]:hover:bg-[var(--bg-surface-subtle)] [@media(hover:hover)]:hover:text-[var(--text-primary)]"
          aria-label="Clear selection"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
