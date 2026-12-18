"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeftIcon } from "@/components/icons";
import { StatusBadge } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { DesignTile, StatCard } from "@/components/ui/cards";
import { ChipGroup } from "@/components/ui/controls";
import { SearchField } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { CHIP_SCROLL_ROW } from "@/app/(app)/designs/_components/my-designs";
import { HEADER_ACTIONS } from "@/app/(app)/designs/_components/open-batch";
import { Pagination } from "@/app/(app)/designs/_components/pagination";
import { NothingFound } from "@/app/(app)/designs/_components/nothing-found";
import { stores, type GeneratedBatch } from "@/lib/data";
import { cn } from "@/lib/cn";
import { CASE_TYPE, failReasons, getBatchProducts, type BatchProduct, type ChannelStatus } from "@/lib/mock/batches";
import { FixFailedProducts, type Reimported } from "./fix-failed-products";
import { FixTitleModal } from "./fix-title-modal";
import { ProgressBar, progressTone, toneText } from "./store-progress";
import { demoImage } from "@/lib/demo-images";

const PAGE_SIZE = 8;

type Filter = "all" | "published" | "failed" | "uploading";

/**
 * Column widths from Figma (Table → Head): 330, 180, 130, 216, 110 with 16 px between.
 * Below 1280 px there is no table: each product is a card with small labels over the values.
 */
const cols = ["xl:w-[330px]", "xl:w-[180px]", "xl:w-[130px]", "xl:w-[216px]", "xl:w-[110px]"];

/** The column name shown over a value in the card layout (phones and tablets). */
function CellLabel({ children }: { children: string }) {
  return <span className="type-12 text-grey-600 xl:hidden">{children}</span>;
}

/** Text buttons in the table: at least 40 px tall for touch below 1280 px. */
const rowAction = "min-h-10 type-14-bold text-teal-500 hover:text-teal-600 xl:min-h-0";

const isFailed = (p: BatchProduct) => p.shopify === "Failed" || p.ebay === "Failed";
const isPublished = (p: BatchProduct) => p.shopify === "Published" && p.ebay === "Published";
const isUploading = (p: BatchProduct) => p.shopify === "Uploading" || p.ebay === "Uploading";

function ChannelCell({ status, reason }: { status: ChannelStatus; reason?: string }) {
  if (status === "Uploading")
    return (
      <span className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full bg-teal-50 px-3 type-13-bold text-teal-500">
        <span className="size-1.5 rounded-full bg-teal-500" aria-hidden="true" />
        Uploading
      </span>
    );
  if (status === "Failed")
    return (
      <div className="flex flex-col items-start gap-[3px]">
        <StatusBadge status="Failed" />
        {reason && <span className="type-12 text-red-500">{reason}</span>}
      </div>
    );
  return <StatusBadge status="Published" />;
}

function ChannelStat({ title, value, total, uploading }: { title: string; value: number; total: number; uploading?: boolean }) {
  const tone = progressTone(value, total, uploading);
  return (
    <div className="flex flex-col gap-1.5 rounded-card bg-grey-100 px-5 py-4 md:px-6 md:py-[22px]">
      <p className="type-15-semibold text-grey-600">{title}</p>
      <p className={cn("type-number-medium", toneText(tone))}>
        {value} / {total}
      </p>
      <ProgressBar value={value} total={total} tone={tone} />
    </div>
  );
}

/**
 * Figma: Batch details. All products of one batch with their status in each store.
 * Products with errors are always on top, with the reason. "Fix title" opens the fix title pop-up.
 */
export function BatchDetails({ batch }: { batch: GeneratedBatch }) {
  const params = useSearchParams();
  const toast = useToast();

  // TODO(api): load the batch products with their status per store (GET /batches/:id/products).
  const [products, setProducts] = useState(() => getBatchProducts(batch));
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [fixing, setFixing] = useState<BatchProduct | null>(() =>
    params.get("fix") === "title" ? (products.find((p) => p.reason === "too-long") ?? null) : null,
  );
  const [fixAll, setFixAll] = useState(() => params.get("fix") === "all");

  const total = products.length;
  const shopify = products.filter((p) => p.shopify === "Published").length;
  const ebay = products.filter((p) => p.ebay === "Published").length;
  const failed = products.filter(isFailed);
  const published = products.filter(isPublished).length;
  const uploading = products.filter(isUploading).length;
  const models = Math.round(batch.products / batch.designs);
  const date = batch.createdAt.split(",")[0];

  // Failed products always on top; the rest keep their order.
  const ordered = [...failed, ...products.filter((p) => !isFailed(p))];
  const q = query.trim().toLowerCase();
  const visible = ordered.filter(
    (p) =>
      (filter === "all" ||
        (filter === "published" && isPublished(p)) ||
        (filter === "failed" && isFailed(p)) ||
        (filter === "uploading" && isUploading(p))) &&
      (!q || p.title.toLowerCase().includes(q) || p.model.toLowerCase().includes(q)),
  );
  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const filters: Array<{ value: Filter; label: string }> = [
    { value: "all", label: `All ${total}` },
    { value: "published", label: `Published ${published}` },
    ...(uploading > 0 ? [{ value: "uploading" as const, label: `Uploading ${uploading}` }] : []),
    { value: "failed", label: `Not uploaded ${failed.length}` },
  ];

  const markUploaded = (updates: Reimported[]) => {
    const byId = new Map(updates.map((u) => [u.id, u.title]));
    setProducts((all) =>
      all.map((p) => (byId.has(p.id) ? { ...p, title: byId.get(p.id)!, ebay: "Published" as const, reason: undefined } : p)),
    );
  };

  const saveTitle = (product: BatchProduct, title: string) => {
    // TODO(api): PATCH /products/:id { title } then POST /products/:id/upload { channel: "ebay" }
    markUploaded([{ id: product.id, title }]);
    setFixing(null);
    toast("Title saved, product uploaded to eBay");
  };

  const tryAgain = (product: BatchProduct) => {
    // TODO(api): POST /products/:id/upload { channel: "ebay" }
    markUploaded([{ id: product.id, title: product.title }]);
    toast("Product uploaded to eBay");
  };

  const reimport = (items: Reimported[]) => {
    // TODO(api): POST /batches/:id/reimport { products: [{ id, title }] } – runs in the background.
    markUploaded(items);
    if (items.length === failed.length) setFixAll(false);
    toast(items.length === 1 ? "1 product uploaded to eBay" : `${items.length} products uploaded to eBay`);
  };

  const shop = stores.find((s) => s.channel === "Shopify");

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between xl:gap-6">
        <div className="flex min-w-0 flex-col gap-1">
          <Link href="/batches" className="flex w-fit items-center gap-1.5 type-14-bold text-teal-500 hover:text-teal-600">
            <ArrowLeftIcon size={16} />
            Generated batches
          </Link>
          <h1 className="type-page text-navy-900">{batch.name}</h1>
          <p className="type-15 text-grey-600">
            {batch.designs} designs on {models} phone models, {batch.uploading ? `publishing since ${date}` : `published on ${date}`}
          </p>
        </div>
        <div className={HEADER_ACTIONS}>
          <Button variant="outline" href={`/designs/${batch.id}`}>
            Open designs
          </Button>
          {failed.length > 0 && (
            <Button onClick={() => setFixAll(true)}>{failed.length === 1 ? "Fix 1 product" : `Fix ${failed.length} products`}</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 md:gap-6">
        <StatCard title="Products in this batch" value={total} note="Soft case" className="max-md:px-5 max-md:py-4 sm:col-span-2 md:col-span-1" />
        <ChannelStat title="Uploaded to Shopify" value={shopify} total={total} uploading={batch.uploading} />
        <ChannelStat title="Uploaded to eBay" value={ebay} total={total} uploading={batch.uploading} />
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:justify-between">
        <SearchField
          placeholder="Search by title or phone model"
          aria-label="Search products"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
        />
        <ChipGroup
          label="Show"
          options={filters}
          value={filter}
          onChange={(v) => {
            setFilter(v);
            setPage(1);
          }}
          className={CHIP_SCROLL_ROW}
        />
      </div>

      {visible.length === 0 && q ? (
        <NothingFound query={query.trim()} what="products" onClear={() => setQuery("")} />
      ) : (
        <>
          <div role="table" aria-label="Products" className="flex flex-col gap-3 xl:block xl:overflow-hidden xl:rounded-card xl:border xl:border-grey-200">
            <div role="row" className="hidden items-center gap-4 bg-grey-100 px-5 py-3 xl:flex">
              {["Product", "Phone model", "Shopify", "eBay", ""].map((h, i) => (
                <span key={i} role="columnheader" className={`${cols[i]} type-13-bold text-grey-600`}>
                  {h}
                </span>
              ))}
            </div>
            {shown.length === 0 && (
              <p className="rounded-card border border-grey-200 px-5 py-6 type-14 text-grey-600 xl:rounded-none xl:border-x-0 xl:border-b-0">
                {filter === "failed" ? "All products got to your stores." : "No products here yet."}
              </p>
            )}
            {shown.map((p) => {
              const reason = p.reason ? failReasons[p.reason] : null;
              return (
                <div key={p.id} role="row" className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 rounded-card border border-grey-200 p-4 xl:flex xl:gap-4 xl:rounded-none xl:border-x-0 xl:border-b-0 xl:px-5 xl:py-3">
                  <div role="cell" className={`${cols[0]} flex min-w-0 items-center gap-3 xl:min-w-[auto]`}>
                    <DesignTile size={44} src={demoImage(p.title)} />
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span title={p.title} className="truncate type-14-semibold text-navy-900 xl:max-w-[241px]">
                        {p.title}
                      </span>
                      <span className="type-12 text-grey-600">
                        {CASE_TYPE.charAt(0) + CASE_TYPE.slice(1).toLowerCase()}
                        <span className="xl:hidden">, {p.model}</span>
                      </span>
                    </div>
                  </div>
                  <div className="col-span-2 row-start-2 grid grid-cols-2 gap-x-4 gap-y-3 xl:contents">
                    {/* Below 1280 px the phone model is shown under the title instead. */}
                    <span role="cell" className={`${cols[1]} hidden type-14 text-navy-900 xl:block`}>
                      {p.model}
                    </span>
                    <div role="cell" className={`${cols[2]} flex flex-col items-start gap-1 xl:block`}>
                      <CellLabel>Shopify</CellLabel>
                      <ChannelCell status={p.shopify} />
                    </div>
                    <div role="cell" className={`${cols[3]} flex flex-col items-start gap-1 xl:block`}>
                      <CellLabel>eBay</CellLabel>
                      <ChannelCell status={p.ebay} reason={reason?.short} />
                    </div>
                  </div>
                  <div role="cell" className={`${cols[4]} col-start-2 row-start-1 -my-2 empty:hidden xl:my-0 xl:empty:block`}>
                    {p.ebay === "Failed" && reason?.fix === "title" ? (
                      <button type="button" onClick={() => setFixing(p)} className={rowAction}>
                        Fix title
                      </button>
                    ) : p.ebay === "Failed" ? (
                      <button type="button" onClick={() => tryAgain(p)} className={rowAction}>
                        Try again
                      </button>
                    ) : isUploading(p) ? null : (
                      // TODO(api): link to the real product page in the store.
                      <a
                        href={shop ? `https://${shop.url}` : "#"}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex items-center xl:inline ${rowAction}`}
                      >
                        View
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <Pagination page={current} pageSize={PAGE_SIZE} total={visible.length} noun="products" onChange={setPage} />
        </>
      )}

      <FixTitleModal product={fixing} onClose={() => setFixing(null)} onSave={saveTitle} />

      <Modal
        open={fixAll && failed.length > 0}
        onClose={() => setFixAll(false)}
        width={640}
        title={`${failed.length} ${failed.length === 1 ? "product was" : "products were"} not uploaded to eBay`}
        description="Change the title if needed and upload them again"
      >
        <FixFailedProducts products={failed} onReimport={reimport} className="-mt-2.5 -mb-5" />
      </Modal>
    </div>
  );
}
