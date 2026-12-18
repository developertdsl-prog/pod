import type { Metadata } from "next";
import { Suspense } from "react";
import { allOrders } from "@/lib/mock/orders";
import { OrderDetails, OrderDetailsSkeleton } from "../_components/order-details";

export function generateStaticParams() {
  return allOrders.map((o) => ({ id: o.id }));
}

export async function generateMetadata({ params }: PageProps<"/orders/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: `Order #${id}` };
}

/**
 * Figma: Order details. Opens from a row in Orders.
 * `params` is read inside <Suspense> so every link to this route shares one prefetched shell.
 */
export default function OrderDetailsPage({ params }: PageProps<"/orders/[id]">) {
  return (
    <Suspense fallback={<OrderDetailsSkeleton />}>
      <OrderDetails params={params} />
    </Suspense>
  );
}
