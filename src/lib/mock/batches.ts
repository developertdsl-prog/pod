/**
 * Mock data for Generated batches and Batch details: the products of each batch and their status in each store.
 * Builds on `generatedBatches` in src/lib/data.ts. Replace with real API calls later.
 */
import { generatedBatches, type GeneratedBatch } from "@/lib/data";
import { getDesignBatch, getDesigns } from "@/lib/mock/designs";

/** eBay allows up to 80 characters in the whole product name. */
export const EBAY_NAME_LIMIT = 80;
export const CASE_TYPE = "Soft Case";

/** The 12 phone models every batch in the mock data is made for. */
export const phoneModels = [
  "iPhone 17 Pro Max",
  "iPhone 17",
  "iPhone 17 Pro",
  "Galaxy S25",
  "Galaxy S25 Ultra",
  "Pixel 10",
  "iPhone 17 Air",
  "iPhone 16",
  "iPhone 16 Pro",
  "Galaxy S24 Ultra",
  "Pixel 10 Pro",
  "iPhone 16 Pro Max",
];

/** Product name = {Design title} – {Phone model} {Case type}. */
export function productName(title: string, model: string) {
  return `${title} – ${model} ${CASE_TYPE}`;
}

export type FailReason = "too-long" | "image" | "duplicate";

export const failReasons: Record<FailReason, { short: string; long: string; fix: "title" | "retry" }> = {
  "too-long": { short: "Title is longer than 80 characters", long: "Title is longer than 80 characters", fix: "title" },
  image: { short: "eBay rejected the image", long: "eBay rejected the image, try again", fix: "retry" },
  duplicate: { short: "Same listing already exists", long: "Same listing already exists", fix: "title" },
};

export type ChannelStatus = "Published" | "Failed" | "Uploading";

export type BatchProduct = {
  id: string;
  title: string; // design title
  model: string;
  shopify: ChannelStatus;
  ebay: ChannelStatus;
  /** Why the product failed on eBay. */
  reason?: FailReason;
};

/** Which products failed on eBay, as [design index, model index, reason]. The first three are the ones in Figma. */
const failures: Record<string, Array<[number, number, FailReason]>> = {
  "funny-dogs": [
    [18, 0, "too-long"],
    [0, 4, "image"],
    [1, 5, "duplicate"],
    [18, 1, "too-long"],
    [18, 2, "too-long"],
    [18, 3, "too-long"],
    [18, 7, "too-long"],
    [18, 8, "too-long"],
    [5, 6, "image"],
    [9, 9, "duplicate"],
    [12, 10, "image"],
    [18, 11, "too-long"],
  ],
  botanical: [
    [2, 0, "image"],
    [4, 3, "duplicate"],
    [7, 5, "image"],
    [9, 1, "duplicate"],
    [11, 8, "image"],
    [14, 10, "image"],
    [16, 2, "duplicate"],
  ],
};

/** Published products shown first in the Figma frame for Funny dogs, as [design index, model index]. */
const pinned: Record<string, Array<[number, number]>> = {
  "funny-dogs": [
    [0, 0],
    [0, 1],
    [1, 0],
    [2, 2],
    [3, 3],
  ],
};

export function getGeneratedBatch(id: string): GeneratedBatch | undefined {
  return generatedBatches.find((b) => b.id === id);
}

/** All products of a batch. Failed products are always on top. */
export function getBatchProducts(batch: GeneratedBatch): BatchProduct[] {
  const designBatch = getDesignBatch(batch.id);
  const titles = designBatch ? getDesigns(designBatch).map((d) => d.title) : Array.from({ length: batch.designs }, (_, i) => `${batch.name} ${i + 1}`);
  const models = phoneModels.slice(0, Math.max(1, Math.round(batch.products / batch.designs)));
  const failed = failures[batch.id] ?? [];
  const failedKey = new Map(failed.map(([d, m, r]) => [`${d}-${m}`, r]));
  const pinnedKeys = (pinned[batch.id] ?? []).map(([d, m]) => `${d}-${m}`);

  const all: BatchProduct[] = [];
  let n = 0;
  titles.forEach((title, d) => {
    models.forEach((model, m) => {
      const key = `${d}-${m}`;
      const reason = failedKey.get(key);
      // A batch that is still uploading: the first `shopify` products are on Shopify, the rest are on the way.
      const shopify: ChannelStatus = batch.uploading ? (n < batch.shopify ? "Published" : "Uploading") : "Published";
      const ebay: ChannelStatus = batch.uploading ? (n < batch.ebay ? "Published" : "Uploading") : reason ? "Failed" : "Published";
      all.push({ id: `${batch.id}-${key}`, title, model, shopify, ebay, reason });
      n++;
    });
  });

  const rank = (p: BatchProduct) => {
    if (p.ebay === "Failed" || p.shopify === "Failed") {
      const i = failed.findIndex(([d, m]) => `${batch.id}-${d}-${m}` === p.id);
      return i;
    }
    const pin = pinnedKeys.indexOf(p.id.slice(batch.id.length + 1));
    return pin >= 0 ? 1000 + pin : 2000;
  };
  return all.map((p, i) => ({ p, i, r: rank(p) })).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.p);
}

/** Products that did not get to eBay, with the reason. */
export function getFailedProducts(batch: GeneratedBatch): BatchProduct[] {
  return getBatchProducts(batch).filter((p) => p.ebay === "Failed");
}
