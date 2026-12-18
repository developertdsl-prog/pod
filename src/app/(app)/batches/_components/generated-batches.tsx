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

/** Column widths from Figma (Table → Head): 310, 80, 90, 150, 150, 170 with 16 px between. */
const cols = ["w-[310px]", "w-20", "w-[90px]", "w-[150px]", "w-[150px]", "w-[170px]"];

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

      <div className="flex items-center justify-between">
        <SearchField placeholder="Search batches" aria-label="Search batches" value={query} onChange={(e) => setQuery(e.target.value)} />
        <ChipGroup label="Show" options={filters} value={filter} onChange={setFilter} />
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
        <div role="table" aria-label="Generated batches" className="overflow-hidden rounded-card border border-grey-200">
          <div role="row" className="flex items-center gap-4 bg-grey-100 px-5 py-3">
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
              className="flex cursor-pointer items-center gap-4 border-t border-grey-200 px-5 py-3 transition-colors hover:bg-grey-100/60"
            >
              <div role="cell" className={`${cols[0]} flex items-center gap-3`}>
                <DesignTile size={44} src={demoImage(r.name)} />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <Link href={`/batches/${r.id}`} onClick={(e) => e.stopPropagation()} className="truncate type-14-bold text-navy-900 hover:text-teal-500">
                    {r.name}
                  </Link>
                  <span className="type-12 text-grey-600">Phone cases, {r.createdAt}</span>
                </div>
              </div>
              <span role="cell" className={`${cols[1]} type-14 text-navy-900`}>
                {r.designs}
              </span>
              <span role="cell" className={`${cols[2]} type-14 text-navy-900`}>
                {r.products}
              </span>
              <div role="cell" className={cols[3]}>
                <StoreProgress value={r.shopify} total={r.products} uploading={r.uploading} />
              </div>
              <div role="cell" className={cols[4]}>
                <StoreProgress value={r.ebay} total={r.products} uploading={r.uploading} />
              </div>
              <div role="cell" className={cols[5]}>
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
                    className="flex items-center gap-1.5 type-14-bold text-teal-500 hover:text-teal-600"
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
          className="scroll-mt-6 rounded-card border-[1.5px] border-coral-500 bg-white px-6 py-5"
        >
          <div className="flex items-center justify-between pb-3.5">
            <div className="flex flex-col gap-1">
              <h2 className="type-17-bold text-navy-900">
                {fixing.name}: {fixing.failed.length} {fixing.failed.length === 1 ? "product was" : "products were"} not uploaded to eBay
              </h2>
              <p className="type-14 text-grey-600">Change the title if needed and upload them again</p>
            </div>
            <button type="button" onClick={() => setFixId(null)} className="type-14-bold text-grey-600 hover:text-navy-900">
              Close
            </button>
          </div>
          <FixFailedProducts key={fixing.id} products={fixing.failed} onReimport={(items) => reimport(fixing, items)} />
        </section>
      )}
    </div>
  );
}
