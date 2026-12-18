"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, NavOrdersIcon } from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge, type Status } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { DesignTile, EmptyState, StatCard } from "@/components/ui/cards";
import { ChipGroup } from "@/components/ui/controls";
import { SearchField } from "@/components/ui/field";
import { formatMoney, type Order } from "@/lib/data";
import { ORDERS_PER_PAGE, orderStats } from "@/lib/mock/orders";
import { Pagination } from "./pagination";
import { demoImage } from "@/lib/demo-images";

type Filter = "All" | Extract<Status, "New" | "Processing" | "Shipped" | "Delivered">;
const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "All", label: "All" },
  { value: "New", label: "New" },
  { value: "Processing", label: "Processing" },
  { value: "Shipped", label: "Shipped" },
  { value: "Delivered", label: "Delivered" },
];

const header = (
  <PageHeader title="Orders" subtitle="Orders from your Shopify and eBay stores" />
);

/** Reads `?state=empty` (a new user without orders). Must be rendered inside <Suspense>. */
export function OrdersWithState({ orders }: { orders: Order[] }) {
  const state = useSearchParams().get("state");
  return <OrdersScreen orders={state === "empty" ? [] : orders} />;
}

/** Figma: Orders and Orders – empty. */
export function OrdersScreen({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col gap-7">
        {header}
        <EmptyState
          icon={<NavOrdersIcon size={38} className="text-grey-600" />}
          title="No orders yet"
          text="Orders from your Shopify and eBay stores will show up here after your first sale."
          actions={
            <>
              <Button variant="outline" href="/channels" iconLeft={<ArrowLeftIcon />}>
                Connect a store
              </Button>
              <Button href="/create" iconRight={<ArrowRightIcon />}>
                Create batch
              </Button>
            </>
          }
        />
      </div>
    );
  }
  return <OrdersList orders={orders} />;
}

function OrdersList({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    return orders.filter((o) => {
      if (filter !== "All" && o.status !== filter) return false;
      if (!q) return true;
      return o.id.includes(q) || o.customer.toLowerCase().includes(q);
    });
  }, [orders, query, filter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / ORDERS_PER_PAGE));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * ORDERS_PER_PAGE, current * ORDERS_PER_PAGE);

  return (
    <div className="flex flex-col gap-7">
      {header}

      <div className="grid grid-cols-3 gap-6">
        <StatCard title="New orders" value={orderStats.newOrders} valueClassName="text-coral-500" />
        <StatCard title="In production" value={orderStats.inProduction} valueClassName="text-teal-500" />
        <StatCard title="Shipped this week" value={orderStats.shippedThisWeek} />
      </div>

      <div className="flex items-center justify-between">
        <SearchField
          placeholder="Search by order or customer"
          aria-label="Search by order or customer"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
        />
        <ChipGroup
          label="Filter by status"
          options={FILTERS}
          value={filter}
          onChange={(v) => {
            setFilter(v);
            setPage(1);
          }}
        />
      </div>

      <div className="overflow-hidden rounded-card border border-grey-200">
        <table className="w-full table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[126px]" />
            <col className="w-[330px]" />
            <col className="w-[106px]" />
            <col className="w-[166px]" />
            <col className="w-[96px]" />
            <col className="w-[146px]" />
            <col />
          </colgroup>
          <thead className="bg-grey-100">
            <tr className="type-13-bold text-grey-600">
              <th className="py-3 pl-5 pr-4 font-bold">Order</th>
              <th className="py-3 pr-4 font-bold">Product</th>
              <th className="py-3 pr-4 font-bold">Store</th>
              <th className="py-3 pr-4 font-bold">Customer</th>
              <th className="py-3 pr-4 font-bold">Total</th>
              <th className="py-3 pr-4 font-bold">Status</th>
              <th className="py-3 pr-5 font-bold">Date</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr
                key={o.id}
                onClick={() => router.push(`/orders/${o.id}`)}
                className="cursor-pointer border-t border-grey-200 type-14 text-navy-900 transition-colors hover:bg-grey-100/60"
              >
                <td className="py-3 pl-5 pr-4">
                  <Link href={`/orders/${o.id}`} onClick={(e) => e.stopPropagation()} className="type-14-bold text-teal-500 hover:text-teal-600">
                    #{o.id}
                  </Link>
                </td>
                <td className="py-3 pr-4">
                  <span className="flex items-center gap-3">
                    <DesignTile size={44} src={demoImage(o.product)} />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate type-14-bold">{o.product}</span>
                      <span className="truncate type-12 text-grey-600">{o.model}</span>
                    </span>
                  </span>
                </td>
                <td className="py-3 pr-4">{o.store}</td>
                <td className="truncate py-3 pr-4">{o.customer}</td>
                <td className="py-3 pr-4">{formatMoney(o.total)}</td>
                <td className="py-3 pr-4">
                  <StatusBadge status={o.status} />
                </td>
                <td className="py-3 pr-5">{o.date}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr className="border-t border-grey-200">
                <td colSpan={7} className="px-5 py-10 text-center type-15 text-grey-600">
                  No orders found{query.trim() ? ` for “${query.trim()}”` : ""}. Try another order number or customer name.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={current} pageSize={ORDERS_PER_PAGE} total={filtered.length} noun="orders" onPageChange={setPage} />
    </div>
  );
}
