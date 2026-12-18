import type { Metadata } from "next";
import { Suspense } from "react";
import { allOrders } from "@/lib/mock/orders";
import { OrdersScreen, OrdersWithState } from "./_components/orders-screen";

export const metadata: Metadata = { title: "Orders" };

/**
 * Figma: Orders. All orders from Shopify and eBay; they go to print automatically.
 * `?state=empty` shows the empty state (a new user without orders).
 */
export default function OrdersPage() {
  // TODO(api): fetch orders for the signed-in account.
  return (
    <Suspense fallback={<OrdersScreen orders={allOrders} />}>
      <OrdersWithState orders={allOrders} />
    </Suspense>
  );
}
