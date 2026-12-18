"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BatchesIcon, RetryIcon } from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { Label } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { DesignTile, EmptyState } from "@/components/ui/cards";
import { ChipGroup } from "@/components/ui/controls";
import { SearchField } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { CHIP_SCROLL_ROW } from "@/app/(app)/designs/_components/my-designs";
import { NothingFound } from "@/app/(app)/designs/_components/nothing-found";
import { generatedBatches, type GeneratedBatch } from "@/lib/data";
import { getFailedProducts, type BatchProduct } from "@/lib/mock/batches";
import { FixFailedProducts, type Reimported } from "./fix-failed-products";
import { StoreProgress } from "./store-progress";
import { demoImage } from "@/lib/demo-images";

type Row = GeneratedBatch & { failed: BatchProduct[] };
type Filter = "all" | "errors" | "progress";

const filters: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "All" },
  { value: "errors", label: "With errors" },
  { value: "progress", label: "In progress" },
];

/**
 * Column widths from Figma (Table → Head): 310, 80, 90, 150, 150, 170 with 16 px between.
 * Below 1280 px there is no table: each batch is a card with small labels over the numbers.
 */
const cols = ["xl:w-[310px]", "xl:w-20", "xl:w-[90px]", "xl:w-[150px]", "xl:w-[150px]", "xl:w-[170px]"];

/** The column name shown over a value in the card layout (phones and tablets). */
function CellLabel({ children }: { children: string }) {
  return <span className="type-12 text-grey-600 xl:hidden">{children}</span>;
}

/**
 * Figma: Generated batches. Every batch with how many products got to Shopify and eBay.
 * A row opens Batch details. "Fix & re-import" shows the products that did not upload and why.
 * States: list, empty (`?state=empty`), nothing found (search).
 */
export function GeneratedBatches() {
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();

  // TODO(api): load the batches with per-channel counts (GET /batches).
  const [rows, setRows] = useState<Row[]>(() =>
    params.get("state") === "empty" ? [] : generatedBatches.map((b) => ({ ...b, failed: getFailedProducts(b) })),
  );
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [fixId, setFixId] = useState<string | null>(() => params.get("fix"));
  const panelRef = useRef<HTMLElement>(null);

  const fixing = rows.find((r) => r.id === fixId && r.failed.length > 0);

  useEffect(() => {
    if (fixId) panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [fixId]);

  const q = query.trim().toLowerCase();
  const visible = rows.filter(
    (r) =>
      (filter === "all" || (filter === "errors" ? r.failed.length > 0 : r.uploading)) &&
      (!q || r.name.toLowerCase().includes(q)),
  );

  const reimport = (batch: Row, items: Reimported[]) => {
    // TODO(api): POST /batches/:id/reimport { products: [{ id, title }] } – runs in the background.
    const ids = new Set(items.map((i) => i.id));
    setRows((all) => all.map((r) => (r.id === batch.id ? { ...r, ebay: r.ebay + items.length, failed: r.failed.filter((p) => !ids.has(p.id)) } : r)));
    if (items.length === batch.failed.length) setFixId(null);
    toast(items.length === 1 ? "1 product uploaded to eBay" : `${items.length} products uploaded to eBay`);
  };

  if (rows.length === 0) {
    return (
      <div className="flex flex-col gap-7">
        <PageHeader title="Generated batches" subtitle="All your batches and how many products got to your stores" />
        <EmptyState
          icon={<BatchesIcon size={38} />}
          title="No batches yet"
          text="Create your first batch: pick designs, choose phone models and publish them to your stores."
          actions={<Button href="/create">Create first batch</Button>}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        title="Generated batches"
        subtitle="All your batches and how many products got to your stores"
        actions={<Button href="/create">Create new batch</Button>}
      />

      <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:justify-between">
        <SearchField placeholder="Search batches" aria-label="Search batches" value={query} onChange={(e) => setQuery(e.target.value)} />
        <ChipGroup label="Show" options={filters} value={filter} onChange={setFilter} className={CHIP_SCROLL_ROW} />
      </div>

      {visible.length === 0 ? (
        q ? (
          <NothingFound query={query.trim()} what="batches" onClear={() => setQuery("")} />
        ) : (
          <EmptyState
            icon={<BatchesIcon size={38} />}
            title={filter === "errors" ? "No errors" : "Nothing is uploading"}
            text={filter === "errors" ? "All products got to your stores." : "All batches have finished uploading."}
            actions={
              <Button variant="outline" onClick={() => setFilter("all")}>
                Show all batches
              </Button>
            }
          />
        )
      ) : (
        <div role="table" aria-label="Generated batches" className="flex flex-col gap-3 xl:block xl:overflow-hidden xl:rounded-card xl:border xl:border-grey-200">
          <div role="row" className="hidden items-center gap-4 bg-grey-100 px-5 py-3 xl:flex">
            {["Batch", "Designs", "Products", "Shopify", "eBay", ""].map((h, i) => (
              <span key={i} role="columnheader" className={`${cols[i]} type-13-bold text-grey-600`}>
                {h}
              </span>
            ))}
          </div>
          {visible.map((r) => (
            <div
              key={r.id}
              role="row"
              onClick={() => router.push(`/batches/${r.id}`)}
              className="grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-4 rounded-card border border-grey-200 p-4 transition-colors hover:bg-grey-100/60 xl:flex xl:gap-4 xl:rounded-none xl:border-x-0 xl:border-b-0 xl:px-5 xl:py-3"
            >
              <div role="cell" className={`${cols[0]} flex min-w-0 items-center gap-3 xl:min-w-[auto]`}>
                <DesignTile size={44} src={demoImage(r.name)} />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <Link href={`/batches/${r.id}`} onClick={(e) => e.stopPropagation()} className="truncate type-14-bold text-navy-900 hover:text-teal-500">
                    {r.name}
                  </Link>
                  <span className="type-12 text-grey-600">Phone cases, {r.createdAt}</span>
                </div>
              </div>
              <div className="col-span-2 row-start-2 grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-4 xl:contents">
                <span role="cell" className={`${cols[1]} flex flex-col gap-0.5 type-14 text-navy-900 xl:block`}>
                  <CellLabel>Designs</CellLabel>
                  {r.designs}
                </span>
                <span role="cell" className={`${cols[2]} flex flex-col gap-0.5 type-14 text-navy-900 xl:block`}>
                  <CellLabel>Products</CellLabel>
                  {r.products}
                </span>
                <div role="cell" className={`${cols[3]} flex flex-col gap-0.5 xl:block`}>
                  <CellLabel>Shopify</CellLabel>
                  <StoreProgress value={r.shopify} total={r.products} uploading={r.uploading} className="max-xl:w-full max-xl:max-w-[150px]" />
                </div>
                <div role="cell" className={`${cols[4]} flex flex-col gap-0.5 xl:block`}>
                  <CellLabel>eBay</CellLabel>
                  <StoreProgress value={r.ebay} total={r.products} uploading={r.uploading} className="max-xl:w-full max-xl:max-w-[150px]" />
                </div>
              </div>
              <div role="cell" className={`${cols[5]} col-start-2 row-start-1`}>
                {r.uploading ? (
                  <Label tone="teal">Uploading…</Label>
                ) : r.failed.length > 0 ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFixId(r.id);
                    }}
                    aria-expanded={fixId === r.id}
                    className="flex min-h-10 items-center gap-1.5 type-14-bold text-teal-500 hover:text-teal-600 xl:min-h-0"
                  >
                    <RetryIcon />
                    Fix &amp; re-import
                  </button>
                ) : (
                  <Label tone="green">All uploaded</Label>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {fixing && (
        <section
          ref={panelRef}
          aria-label={`Fix ${fixing.name}`}
          className="scroll-mt-6 rounded-card border-[1.5px] border-coral-500 bg-white px-4 py-4 sm:px-6 sm:py-5"
        >
          <div className="flex items-start justify-between gap-4 pb-3.5 sm:items-center">
            <div className="flex flex-col gap-1">
              <h2 className="type-17-bold text-navy-900">
                {fixing.name}: {fixing.failed.length} {fixing.failed.length === 1 ? "product was" : "products were"} not uploaded to eBay
              </h2>
              <p className="type-14 text-grey-600">Change the title if needed and upload them again</p>
            </div>
            <button type="button" onClick={() => setFixId(null)} className="-my-2.5 min-h-10 shrink-0 type-14-bold text-grey-600 hover:text-navy-900 sm:my-0 sm:min-h-0">
              Close
            </button>
          </div>
          <FixFailedProducts key={fixing.id} products={fixing.failed} onReimport={(items) => reimport(fixing, items)} />
        </section>
      )}
    </div>
  );
}
