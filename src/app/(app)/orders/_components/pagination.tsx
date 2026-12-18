"use client";

import { cn } from "@/lib/cn";

/** Page numbers to show: first, last and the pages around the current one, with "…" for gaps. */
export function pageItems(current: number, total: number): Array<number | "gap"> {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 2) [2, 3].forEach((p) => pages.add(p));
  if (current >= total - 1) [total - 1, total - 2].forEach((p) => pages.add(p));
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const items: Array<number | "gap"> = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev === 2) items.push(prev + 1);
    else if (prev !== undefined && p - prev > 2) items.push("gap");
    items.push(p);
  });
  return items;
}

/**
 * Figma: Pagination. "Showing 1 to 8 of 133 orders" on the left, round page buttons on the right.
 * Orders uses 32 px buttons, Payments uses 36 px ("lg").
 */
export function Pagination({
  page,
  pageSize,
  total,
  noun,
  onPageChange,
  size = "md",
}: {
  page: number;
  pageSize: number;
  total: number;
  noun: string;
  onPageChange: (page: number) => void;
  size?: "md" | "lg";
}) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  // 40 px touch targets below 1280 px; the Figma sizes from there up.
  const btn = size === "lg" ? "size-10 xl:size-9 type-14-bold" : "size-10 xl:size-8 type-13-bold";

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
      <p className="type-14 text-grey-600">
        {total === 0 ? `Showing 0 ${noun}` : `Showing ${from} to ${to} of ${total} ${noun}`}
      </p>
      {pageCount > 1 && (
        <nav aria-label="Pages" className={cn("flex", size === "lg" ? "gap-2.5" : "gap-2")}>
          {pageItems(page, pageCount).map((p, i) =>
            p === "gap" ? (
              <span key={`gap-${i}`} className={cn("flex items-center justify-center rounded-full bg-grey-100 text-navy-900", btn)} aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={p === page ? "page" : undefined}
                aria-label={`Page ${p}`}
                className={cn(
                  "flex items-center justify-center rounded-full transition-colors",
                  btn,
                  p === page ? "bg-coral-500 text-white" : "bg-grey-100 text-navy-900 hover:bg-teal-50 hover:text-teal-500",
                )}
              >
                {p}
              </button>
            ),
          )}
        </nav>
      )}
    </div>
  );
}
