"use client";

import { cn } from "@/lib/cn";

/** Page numbers to show: all when there are 5 or fewer, otherwise the first three (or around the current one), "…" and the last. */
function pageItems(current: number, total: number): Array<number | "gap"> {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, "gap", total];
  if (current >= total - 2) return [1, "gap", total - 2, total - 1, total];
  return [1, "gap", current, "gap", total];
}

/**
 * Figma: Pagination. "Showing 1 to 8 of 36 design batches" on the left, round page buttons on the right.
 * The current page is coral; the others are grey. Hidden when everything fits on one page except the text.
 */
export function Pagination({
  page,
  pageSize,
  total,
  noun,
  onChange,
  className,
}: {
  page: number;
  pageSize: number;
  total: number;
  noun: string;
  onChange: (page: number) => void;
  className?: string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className={cn("flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between", className)}>
      <p className="type-14 text-grey-600">
        Showing {from} to {to} of {total.toLocaleString("en-US")} {noun}
      </p>
      {pages > 1 && (
        <nav aria-label="Pages" className="flex gap-2.5">
          {pageItems(page, pages).map((item, i) =>
            item === "gap" ? (
              <span key={`gap-${i}`} aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-grey-100 type-14-bold text-navy-900 xl:size-9">
                ...
              </span>
            ) : (
              <button
                key={item}
                type="button"
                aria-current={item === page ? "page" : undefined}
                aria-label={`Page ${item}`}
                onClick={() => onChange(item)}
                className={cn(
                  "flex size-10 items-center justify-center rounded-full type-14-bold transition-colors xl:size-9",
                  item === page ? "bg-coral-500 text-white" : "bg-grey-100 text-navy-900 hover:bg-grey-200",
                )}
              >
                {item}
              </button>
            ),
          )}
        </nav>
      )}
    </div>
  );
}
