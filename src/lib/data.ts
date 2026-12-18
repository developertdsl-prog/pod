/**
 * Mock data taken from the Figma screens. Replace these with real API calls later.
 * Everything here is plain data so it can be used from Server and Client Components.
 */
import type { Status } from "@/components/ui/badges";

export const user = {
  firstName: "Alex",
  name: "Alex Morgan",
  email: "alex@funnycases.com",
  tokens: 1250,
};

export type StoreChannel = "Shopify" | "eBay";

export type Store = {
  id: string;
  name: string;
  channel: StoreChannel;
  url: string;
  products: number;
  connectedAt: string;
};

export const stores: Store[] = [
  { id: "funny-cases-store", name: "funny-cases-store", channel: "Shopify", url: "funny-cases-store.myshopify.com", products: 2340, connectedAt: "12 Mar 2026" },
  { id: "cases-and-co", name: "cases-and-co", channel: "Shopify", url: "cases-and-co.myshopify.com", products: 860, connectedAt: "2 Sep 2026" },
  { id: "funnycases_uk", name: "funnycases_uk", channel: "eBay", url: "ebay.co.uk/str/funnycasesuk", products: 3112, connectedAt: "20 Apr 2026" },
];

export type Order = {
  id: string; // "10482"
  product: string;
  model: string;
  store: StoreChannel;
  customer: string;
  total: number;
  status: Status;
  date: string;
};

export const orders: Order[] = [
  { id: "10482", product: "Funny dog Rottweiler", model: "iPhone 17 Soft Case", store: "Shopify", customer: "Emma Johnson", total: 24.9, status: "New", date: "8 Dec" },
  { id: "10481", product: "Cool pug in sunglasses", model: "iPhone 16 Soft Case", store: "eBay", customer: "Liam Smith", total: 22.5, status: "New", date: "8 Dec" },
  { id: "10480", product: "Corgi on the beach", model: "Galaxy S25 Soft Case", store: "Shopify", customer: "Olivia Brown", total: 24.9, status: "Processing", date: "7 Dec" },
  { id: "10479", product: "Dachshund surfer", model: "iPhone 17 Pro Soft Case", store: "Shopify", customer: "Noah Davis", total: 49.8, status: "Processing", date: "7 Dec" },
  { id: "10478", product: "Funny dog Rottweiler", model: "Pixel 10 Soft Case", store: "eBay", customer: "Ava Wilson", total: 22.5, status: "Shipped", date: "6 Dec" },
  { id: "10477", product: "Cool pug in sunglasses", model: "iPhone 17 Air Soft Case", store: "Shopify", customer: "Mia Taylor", total: 24.9, status: "Shipped", date: "6 Dec" },
  { id: "10476", product: "Corgi on the beach", model: "iPhone 16 Pro Soft Case", store: "Shopify", customer: "Lucas Moore", total: 24.9, status: "Delivered", date: "4 Dec" },
  { id: "10475", product: "Dachshund surfer", model: "Galaxy S24 Ultra Soft Case", store: "eBay", customer: "Sophia Martin", total: 22.5, status: "Delivered", date: "3 Dec" },
];
export const ordersTotal = 133;

export type GeneratedBatch = {
  id: string;
  name: string;
  createdAt: string; // "8 Dec 2026, 14:20"
  shortDate: string; // "8 Dec"
  designs: number;
  products: number;
  shopify: number; // products uploaded to Shopify
  ebay: number; // products uploaded to eBay
  uploading?: boolean;
};

export const generatedBatches: GeneratedBatch[] = [
  { id: "funny-dogs", name: "Funny dogs", createdAt: "8 Dec 2026, 14:20", shortDate: "8 Dec", designs: 24, products: 288, shopify: 288, ebay: 276 },
  { id: "retro-sunsets", name: "Retro sunsets", createdAt: "8 Dec 2026, 10:05", shortDate: "8 Dec", designs: 40, products: 480, shopify: 480, ebay: 480 },
  { id: "cute-cats", name: "Cute cats", createdAt: "7 Dec 2026, 18:42", shortDate: "7 Dec", designs: 120, products: 1440, shopify: 1210, ebay: 0, uploading: true },
  { id: "botanical", name: "Botanical", createdAt: "7 Dec 2026, 11:10", shortDate: "7 Dec", designs: 18, products: 216, shopify: 216, ebay: 209 },
  { id: "typography-quotes", name: "Typography quotes", createdAt: "6 Dec 2026, 16:30", shortDate: "6 Dec", designs: 32, products: 384, shopify: 384, ebay: 384 },
  { id: "space-animals", name: "Space animals", createdAt: "5 Dec 2026, 09:15", shortDate: "5 Dec", designs: 60, products: 720, shopify: 720, ebay: 720 },
];

/** Products not uploaded = (products × channels) − uploaded, ignoring batches still uploading. */
export function notUploaded(b: GeneratedBatch) {
  if (b.uploading) return 0;
  return b.products * 2 - b.shopify - b.ebay;
}

export type Notification = {
  id: string;
  title: string;
  text: string;
  time: string;
  tone: "red" | "green" | "coral" | "teal";
  unread: boolean;
  href: string;
};

export const notifications: Notification[] = [
  { id: "n1", title: "12 products were not uploaded to eBay", text: "Funny dogs batch", time: "10 min ago", tone: "red", unread: true, href: "/batches/funny-dogs" },
  { id: "n2", title: "Batch Retro sunsets is live", text: "480 products on Shopify and eBay", time: "1 hour ago", tone: "green", unread: true, href: "/batches/retro-sunsets" },
  { id: "n3", title: "New order #10482", text: "Funny dog Rottweiler – iPhone 17 Soft Case", time: "2 hours ago", tone: "coral", unread: false, href: "/orders/10482" },
  { id: "n4", title: "Cute cats: 25 designs are ready", text: "Generated with AI", time: "Yesterday", tone: "teal", unread: false, href: "/designs" },
];

export const topProducts = [
  { name: "Funny dog Rottweiler", model: "iPhone 17 Soft Case", sold: 48 },
  { name: "Retro sunset beach", model: "iPhone 17 Pro Soft Case", sold: 36 },
  { name: "Cat in a space suit", model: "Galaxy S25 Soft Case", sold: 29 },
  { name: "Stay wild", model: "Pixel 10 Soft Case", sold: 21 },
];

export function formatMoney(value: number) {
  return `$${value.toFixed(2)}`;
}

export function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}
