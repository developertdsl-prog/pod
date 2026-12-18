"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DesignTile } from "@/components/ui/cards";
import { Checkbox } from "@/components/ui/controls";
import { cn } from "@/lib/cn";
import { CASE_TYPE, EBAY_NAME_LIMIT, failReasons, productName, type BatchProduct } from "@/lib/mock/batches";
import { demoImage } from "@/lib/demo-images";

const SHOWN = 3;

export type Reimported = { id: string; title: string };

/**
 * Figma: Fix panel ("Fix & re-import"). The products that did not get to eBay, with the reason.
 * The user can change each title and upload the picked products again.
 * Used as a panel under the table in Generated batches and inside a pop-up in Batch details.
 */
export function FixFailedProducts({
  products,
  onReimport,
  className,
}: {
  products: BatchProduct[];
  onReimport: (items: Reimported[]) => void;
  className?: string;
}) {
  const [titles, setTitles] = useState<Record<string, string>>(() => Object.fromEntries(products.map((p) => [p.id, p.title])));
  const [checked, setChecked] = useState<Set<string>>(() => new Set(products.map((p) => p.id)));
  const [expanded, setExpanded] = useState(false);
  const [tried, setTried] = useState(false);

  const nameLength = (p: BatchProduct) => productName((titles[p.id] ?? p.title).trim(), p.model).length;
  const problem = (p: BatchProduct): string | null => {
    const title = (titles[p.id] ?? p.title).trim();
    if (!title) return "Write a title";
    const len = nameLength(p);
    if (len > EBAY_NAME_LIMIT) return `${len} of ${EBAY_NAME_LIMIT} characters with the phone model. Make it shorter.`;
    if (p.reason === "duplicate" && title === p.title) return "Change the title, the same listing already exists";
    return null;
  };

  const shown = expanded ? products : products.slice(0, SHOWN);
  const more = products.length - SHOWN;
  const picked = products.filter((p) => checked.has(p.id));

  const submit = () => {
    setTried(true);
    if (picked.some((p) => problem(p))) {
      setExpanded(true);
      return;
    }
    onReimport(picked.map((p) => ({ id: p.id, title: (titles[p.id] ?? p.title).trim() })));
  };

  return (
    <div className={className}>
      <ul>
        {shown.map((p) => {
          const on = checked.has(p.id);
          const issue = on && tried ? problem(p) : null;
          const reason = p.reason ? failReasons[p.reason] : null;
          const fits = nameLength(p) <= EBAY_NAME_LIMIT;
          return (
            <li key={p.id} className="flex items-center gap-3.5 py-2.5">
              <DesignTile size={44} iconSize={28} src={demoImage(p.title)} />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <input
                  aria-label={`Title of ${p.title}, ${p.model}`}
                  aria-invalid={issue ? true : undefined}
                  value={titles[p.id] ?? ""}
                  onChange={(e) => setTitles((t) => ({ ...t, [p.id]: e.target.value }))}
                  className={cn(
                    "w-full rounded-field border bg-white px-3 py-[9px] type-14 text-navy-900 outline-none transition-colors focus-visible:outline-none",
                    issue ? "border-red-500" : "border-grey-200 focus:border-teal-500",
                  )}
                />
                <p className="flex flex-wrap gap-x-2.5 type-13 text-grey-600">
                  <span>
                    {p.model} {CASE_TYPE}
                  </span>
                  {issue ? (
                    <span className="type-13-semibold text-red-500">{issue}</span>
                  ) : p.reason === "too-long" && fits ? (
                    <span className="type-13-semibold text-green-500">
                      Fits now: {nameLength(p)} of {EBAY_NAME_LIMIT} characters
                    </span>
                  ) : (
                    reason && <span className="type-13-semibold text-red-500">{reason.long}</span>
                  )}
                </p>
              </div>
              <Checkbox
                aria-label={`Re-import ${p.title}, ${p.model}`}
                checked={on}
                onChange={(v) =>
                  setChecked((s) => {
                    const next = new Set(s);
                    if (v) next.add(p.id);
                    else next.delete(p.id);
                    return next;
                  })
                }
              />
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
        {more > 0 ? (
          <button type="button" onClick={() => setExpanded((e) => !e)} className="min-h-10 type-14-bold text-teal-500 hover:text-teal-600 xl:min-h-0">
            {expanded ? "Show less" : `+ ${more} more`}
          </button>
        ) : (
          <span />
        )}
        <Button onClick={submit} disabled={picked.length === 0}>
          {picked.length === 1 ? "Re-import 1 product" : `Re-import ${picked.length} products`}
        </Button>
      </div>
    </div>
  );
}
