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

/** Column widths from Figma (Table → Head): 330, 180, 130, 216, 110 with 16 px between. */
const cols = ["w-[330px]", "w-[180px]", "w-[130px]", "w-[216px]", "w-[110px]"];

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
    <div className="flex flex-col gap-1.5 rounded-card bg-grey-100 px-6 py-[22px]">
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
      <div className="flex items-center justify-between gap-6">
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
        <div className="flex shrink-0 items-center gap-4">
          <Button variant="outline" href={`/designs/${batch.id}`}>
            Open designs
          </Button>
          {failed.length > 0 && (
            <Button onClick={() => setFixAll(true)}>{failed.length === 1 ? "Fix 1 product" : `Fix ${failed.length} products`}</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <StatCard title="Products in this batch" value={total} note="Soft case" />
        <ChannelStat title="Uploaded to Shopify" value={shopify} total={total} uploading={batch.uploading} />
        <ChannelStat title="Uploaded to eBay" value={ebay} total={total} uploading={batch.uploading} />
      </div>

      <div className="flex items-center justify-between">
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
        />
      </div>

      {visible.length === 0 && q ? (
        <NothingFound query={query.trim()} what="products" onClear={() => setQuery("")} />
      ) : (
        <>
          <div role="table" aria-label="Products" className="overflow-hidden rounded-card border border-grey-200">
            <div role="row" className="flex items-center gap-4 bg-grey-100 px-5 py-3">
              {["Product", "Phone model", "Shopify", "eBay", ""].map((h, i) => (
                <span key={i} role="columnheader" className={`${cols[i]} type-13-bold text-grey-600`}>
                  {h}
                </span>
              ))}
            </div>
            {shown.length === 0 && (
              <p className="border-t border-grey-200 px-5 py-6 type-14 text-grey-600">
                {filter === "failed" ? "All products got to your stores." : "No products here yet."}
              </p>
            )}
            {shown.map((p) => {
              const reason = p.reason ? failReasons[p.reason] : null;
              return (
                <div key={p.id} role="row" className="flex items-center gap-4 border-t border-grey-200 px-5 py-3">
                  <div role="cell" className={`${cols[0]} flex items-center gap-3`}>
                    <DesignTile size={44} src={demoImage(p.title)} />
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span title={p.title} className="max-w-[241px] truncate type-14-semibold text-navy-900">
                        {p.title}
                      </span>
                      <span className="type-12 text-grey-600">{CASE_TYPE.charAt(0) + CASE_TYPE.slice(1).toLowerCase()}</span>
                    </div>
                  </div>
                  <span role="cell" className={`${cols[1]} type-14 text-navy-900`}>
                    {p.model}
                  </span>
                  <div role="cell" className={cols[2]}>
                    <ChannelCell status={p.shopify} />
                  </div>
                  <div role="cell" className={cols[3]}>
                    <ChannelCell status={p.ebay} reason={reason?.short} />
                  </div>
                  <div role="cell" className={cols[4]}>
                    {p.ebay === "Failed" && reason?.fix === "title" ? (
                      <button type="button" onClick={() => setFixing(p)} className="type-14-bold text-teal-500 hover:text-teal-600">
                        Fix title
                      </button>
                    ) : p.ebay === "Failed" ? (
                      <button type="button" onClick={() => tryAgain(p)} className="type-14-bold text-teal-500 hover:text-teal-600">
                        Try again
                      </button>
                    ) : isUploading(p) ? null : (
                      // TODO(api): link to the real product page in the store.
                      <a
                        href={shop ? `https://${shop.url}` : "#"}
                        target="_blank"
                        rel="noreferrer"
                        className="type-14-bold text-teal-500 hover:text-teal-600"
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
