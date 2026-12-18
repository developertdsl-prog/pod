/**
 * Mock account data for Payments, Buy tokens, Channels and Settings.
 * Plain data, safe to pass to Client Components. Replace with real API calls later.
 */
import { stores, user, type Store, type StoreChannel } from "@/lib/data";

/* ---------- Tokens and payments ---------- */

export type TokenPackage = { tokens: number; price: number; perDesign: string };

/** 1 token = 1 design. Packages and prices are the designer's example. TODO(api): from the billing config. */
export const tokenPackages: TokenPackage[] = [
  { tokens: 100, price: 5, perDesign: "$0.05" },
  { tokens: 500, price: 20, perDesign: "$0.04" },
  { tokens: 1000, price: 35, perDesign: "$0.035" },
  { tokens: 5000, price: 150, perDesign: "$0.03" },
];
export const DEFAULT_PACKAGE = 500;

export type PaymentCard = { brand: string; last4: string; expires: string };

/** The saved card. Only brand, last 4 digits and expiry are ever shown; the provider keeps the card. */
export const paymentCard: PaymentCard = { brand: "Visa", last4: "0000", expires: "09/2028" };

export type Payment = {
  id: string;
  date: string; // "8 Dec 2026, 14:02"
  tokens: number;
  amount: number;
  status: "Paid" | "Failed";
};

export const PAYMENTS_PER_PAGE = 6;

/** Payment history, newest first. The first 6 are the rows in Figma. TODO(api): GET /payments */
export const payments: Payment[] = [
  { id: "p14", date: "8 Dec 2026, 14:02", tokens: 500, amount: 20, status: "Paid" },
  { id: "p13", date: "1 Dec 2026, 09:40", tokens: 1000, amount: 35, status: "Paid" },
  { id: "p12", date: "1 Dec 2026, 09:38", tokens: 1000, amount: 35, status: "Failed" },
  { id: "p11", date: "22 Nov 2026, 17:15", tokens: 100, amount: 5, status: "Paid" },
  { id: "p10", date: "14 Nov 2026, 12:03", tokens: 500, amount: 20, status: "Paid" },
  { id: "p9", date: "2 Nov 2026, 10:27", tokens: 100, amount: 5, status: "Paid" },
  { id: "p8", date: "28 Oct 2026, 15:44", tokens: 500, amount: 20, status: "Paid" },
  { id: "p7", date: "19 Oct 2026, 11:09", tokens: 100, amount: 5, status: "Paid" },
  { id: "p6", date: "10 Oct 2026, 08:51", tokens: 1000, amount: 35, status: "Paid" },
  { id: "p5", date: "2 Oct 2026, 19:20", tokens: 100, amount: 5, status: "Failed" },
  { id: "p4", date: "2 Oct 2026, 19:18", tokens: 100, amount: 5, status: "Paid" },
  { id: "p3", date: "21 Sep 2026, 13:37", tokens: 500, amount: 20, status: "Paid" },
  { id: "p2", date: "9 Sep 2026, 10:05", tokens: 100, amount: 5, status: "Paid" },
  { id: "p1", date: "2 Sep 2026, 16:30", tokens: 100, amount: 5, status: "Paid" },
];

export const tokenBalance = user.tokens;

/* ---------- Channels ---------- */

export type ChannelStore = Store & {
  failedToImport: number;
  lastSync: string;
};

const storeExtras: Record<string, { failedToImport: number; lastSync: string }> = {
  "funny-cases-store": { failedToImport: 0, lastSync: "Today, 09:41" },
  "cases-and-co": { failedToImport: 0, lastSync: "Today, 09:38" },
  funnycases_uk: { failedToImport: 12, lastSync: "Today, 09:40" },
};

/** Connected stores with the numbers shown in Channels. TODO(api): GET /channels */
export const channelStores: ChannelStore[] = stores.map((s) => ({
  ...s,
  ...(storeExtras[s.id] ?? { failedToImport: 0, lastSync: "Today" }),
}));

export const channelInfo: Record<StoreChannel, { name: string; logo: string; pitch: string }> = {
  Shopify: { name: "Shopify", logo: "S", pitch: "Connect your Shopify store to publish designs as products." },
  eBay: { name: "eBay", logo: "eB", pitch: "Connect your eBay account to publish designs as eBay listings." },
};

/* ---------- Settings ---------- */

export type AccountSettings = {
  name: string;
  email: string;
  productName: string;
  description: string;
  price: string;
  compareAtPrice: string;
};

/** The description and prices are empty on purpose: the client adds them later. TODO(api): GET /settings */
export const accountSettings: AccountSettings = {
  name: user.name,
  email: user.email,
  productName: "{Design title} – {Phone model} Soft Case",
  description: "",
  price: "",
  compareAtPrice: "",
};
