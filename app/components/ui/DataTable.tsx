import type { ReactNode } from "react";
import { cn } from "@/app/lib/cn";
import { TableRowsSkeleton } from "./Skeleton";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right" | "center";
  numeric?: boolean;
  headerClassName?: string;
  cellClassName?: string;
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  columns: ReadonlyArray<DataTableColumn<T>>;
  rows: ReadonlyArray<T>;
  getRowKey: (row: T, index: number) => string;
  loading?: boolean;
  skeletonRows?: number;
  emptyState?: ReactNode;
  caption?: string;
  className?: string;
}

const ALIGN_CLASS = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
} as const;

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  loading = false,
  skeletonRows = 5,
  emptyState,
  caption,
  className,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]",
          className,
        )}
      >
        <TableRowsSkeleton rows={skeletonRows} columns={columns.length} />
      </div>
    );
  }

  if (rows.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)]",
        className,
      )}
    >
      <div className="afyvia-scroll-x">
        <table className="w-full border-collapse text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="sticky top-0 z-10 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
            <tr>
              {columns.map((col, colIndex) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap px-4 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]",
                    ALIGN_CLASS[col.align ?? (col.numeric ? "right" : "left")],
                    colIndex === 0 &&
                      "afyvia-sticky-col bg-[var(--bg-surface-subtle)] z-20",
                    col.headerClassName,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {rows.map((row, index) => (
              <tr
                key={getRowKey(row, index)}
                className="transition-colors duration-150 [@media(hover:hover)]:hover:bg-[var(--bg-surface-subtle)]/55"
              >
                {columns.map((col, colIndex) => (
                  <td
                    key={col.key}
                    className={cn(
                      "px-4 py-3.5 text-[var(--text-primary)]",
                      ALIGN_CLASS[col.align ?? (col.numeric ? "right" : "left")],
                      col.numeric && "clinical-num",
                      colIndex === 0 && "afyvia-sticky-col",
                      col.cellClassName,
                    )}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
