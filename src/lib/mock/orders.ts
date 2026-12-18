/**
 * Mock orders for Orders and Order details.
 * The first 8 come from `orders` in data.ts (the rows shown in Figma); the rest are generated
 * so the list has 133 orders and 17 pages, as designed.
 * TODO(api): replace with the orders API (orders come from Shopify and eBay webhooks).
 */
import type { Status } from "@/components/ui/badges";
import { generatedBatches, orders as baseOrders, ordersTotal, type Order, type StoreChannel } from "@/lib/data";

export const ORDERS_PER_PAGE = 8;

/** Numbers in the stat cards on top of Orders. TODO(api): from the orders summary endpoint. */
export const orderStats = { newOrders: 12, inProduction: 34, shippedThisWeek: 87 };

const YEAR = 2026;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Day number in December 2026 (can be 0 or negative for November). */
function dateOf(day: number) {
  return new Date(Date.UTC(YEAR, 11, day));
}
function shortDate(d: Date) {
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}
function pad(n: number) {
  return String(n).padStart(2, "0");
}

const PRODUCTS = [
  { product: "Funny dog Rottweiler", batch: "funny-dogs" },
  { product: "Cool pug in sunglasses", batch: "funny-dogs" },
  { product: "Corgi on the beach", batch: "funny-dogs" },
  { product: "Dachshund surfer", batch: "funny-dogs" },
  { product: "Retro sunset beach", batch: "retro-sunsets" },
  { product: "Cat in a space suit", batch: "space-animals" },
  { product: "Stay wild", batch: "typography-quotes" },
  { product: "Sleepy kitten", batch: "cute-cats" },
  { product: "Monstera leaves", batch: "botanical" },
];
const MODELS = [
  "iPhone 17 Soft Case",
  "iPhone 17 Pro Soft Case",
  "iPhone 16 Soft Case",
  "Galaxy S25 Soft Case",
  "Pixel 10 Soft Case",
  "iPhone 17 Air Soft Case",
  "iPhone 16 Pro Soft Case",
  "Galaxy S24 Ultra Soft Case",
];
const CUSTOMERS = [
  "James Anderson", "Isabella Thomas", "Benjamin Jackson", "Charlotte White", "Henry Harris",
  "Amelia Martin", "Alexander Thompson", "Harper Garcia", "William Martinez", "Evelyn Robinson",
  "Daniel Clark", "Abigail Lewis", "Matthew Lee", "Emily Walker", "Jack Hall", "Ella Allen",
  "Samuel Young", "Grace King", "Leo Wright", "Chloe Scott", "Owen Green", "Lily Baker",
];

/** Unit price per store. Orders with a higher total have more than one case. */
export const UNIT_PRICE: Record<StoreChannel, number> = { Shopify: 24.9, eBay: 22.5 };

/** Time each Figma order came in. */
const baseTimes: Record<string, [number, number]> = {
  "10482": [9, 12], "10481": [8, 47], "10480": [18, 3], "10479": [14, 36],
  "10478": [11, 24], "10477": [10, 2], "10476": [16, 55], "10475": [12, 18],
};

type OrderRecord = Order & { day: number; batchId: string };

function buildOrders(): OrderRecord[] {
  const list: OrderRecord[] = baseOrders.map((o) => {
    const day = Number(o.date.split(" ")[0]); // all Figma orders are in December
    const batchId = PRODUCTS.find((p) => p.product === o.product)?.batch ?? "funny-dogs";
    return { ...o, day, batchId };
  });
  const lastId = Number(baseOrders[baseOrders.length - 1].id);
  const extra = ordersTotal - baseOrders.length;
  for (let i = 0; i < extra; i++) {
    const id = String(lastId - 1 - i);
    const p = PRODUCTS[(i * 5 + 3) % PRODUCTS.length];
    const store: StoreChannel = i % 3 === 1 ? "eBay" : "Shopify";
    const qty = i % 11 === 4 ? 2 : 1;
    const day = 3 - Math.floor((i + 1) / 4); // about four orders a day, going back from 3 Dec
    const status: Status = day >= 2 ? "Shipped" : "Delivered";
    list.push({
      id,
      product: p.product,
      model: MODELS[(i * 3 + 1) % MODELS.length],
      store,
      customer: CUSTOMERS[(i * 7) % CUSTOMERS.length],
      total: Math.round(UNIT_PRICE[store] * qty * 100) / 100,
      status,
      date: shortDate(dateOf(day)),
      day,
      batchId: p.batch,
    });
  }
  return list;
}

const ALL: OrderRecord[] = buildOrders();

/** All orders, newest first. Plain data, safe to pass to Client Components. */
export const allOrders: Order[] = ALL.map((o) => ({
  id: o.id,
  product: o.product,
  model: o.model,
  store: o.store,
  customer: o.customer,
  total: o.total,
  status: o.status,
  date: o.date,
}));

export type TimelineStep = { label: string; time: string; done: boolean };

export type OrderDetails = Order & {
  receivedAt: string; // "6 Dec 2026 at 11:24"
  email: string;
  address: string[];
  quantity: number;
  unitPrice: number;
  shipping: number; // 0 = Free
  tracking?: string;
  batch: { id: string; name: string };
  timeline: TimelineStep[];
  storeUrl: string;
};

const ADDRESSES = [
  ["12 Example Street", "Austin, TX 00000", "United States"],
  ["48 Sample Road", "Leeds LS1 0AA", "United Kingdom"],
  ["7 Demo Avenue", "Denver, CO 00000", "United States"],
  ["221 Test Lane", "Toronto, ON M5V 0A0", "Canada"],
];

function timeOf(id: string): [number, number] {
  if (baseTimes[id]) return baseTimes[id];
  const n = Number(id);
  return [8 + ((n * 7) % 11), (n * 13) % 60];
}

/** Everything Order details needs. TODO(api): GET /orders/:id */
export function getOrderDetails(id: string): OrderDetails | undefined {
  const index = ALL.findIndex((o) => o.id === id);
  if (index === -1) return undefined;
  const o = ALL[index];
  const [h, m] = timeOf(o.id);
  const received = dateOf(o.day);
  const at = (d: Date, hh: number, mm: number) => `${shortDate(d)}, ${pad(hh)}:${pad(mm)}`;
  const shippedDay = dateOf(o.day + 1);
  const deliveredDay = dateOf(o.day + 4);
  const stage = ["New", "Processing", "Shipped", "Delivered"].indexOf(o.status);

  const timeline: TimelineStep[] = [
    { label: "Order received", time: at(received, h, m), done: true },
    { label: "Sent to print", time: stage >= 1 ? at(received, h, m + 1) : "In a few minutes", done: stage >= 1 },
    { label: "Shipped", time: stage >= 2 ? at(shippedDay, 16, 10) : `Expected ${shortDate(shippedDay)}`, done: stage >= 2 },
    { label: "Delivered", time: stage >= 3 ? at(deliveredDay, 13, 30) : `Expected ${shortDate(deliveredDay)}`, done: stage >= 3 },
  ];

  const unitPrice = UNIT_PRICE[o.store];
  const quantity = Math.max(1, Math.round(o.total / unitPrice));
  const [first, last] = o.customer.toLowerCase().split(" ");
  const batch = generatedBatches.find((b) => b.id === o.batchId) ?? generatedBatches[0];

  return {
    ...o,
    receivedAt: `${shortDate(received)} ${YEAR} at ${pad(h)}:${pad(m)}`,
    email: `${first}.${last}@example.com`,
    address: [o.customer, ...ADDRESSES[index % ADDRESSES.length]],
    quantity,
    unitPrice,
    shipping: 0,
    tracking: stage >= 2 ? `TRACK-${o.id.padStart(10, "0")}` : undefined,
    batch: { id: batch.id, name: batch.name },
    timeline,
    // TODO(api): the real order URL in the store admin.
    storeUrl: o.store === "eBay" ? "https://www.ebay.com/sh/ord" : "https://admin.shopify.com/",
  };
}
