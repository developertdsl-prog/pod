import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLeftIcon, CheckIcon, InfoIcon } from "@/components/icons";
import { StatusBadge } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { DesignTile } from "@/components/ui/cards";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/data";
import { getOrderDetails, type TimelineStep } from "@/lib/mock/orders";
import { demoImage } from "@/lib/demo-images";

function BackLink() {
  return (
    <Link href="/orders" className="relative flex w-fit items-center gap-1.5 type-14-bold text-teal-500 after:absolute after:-inset-x-2 after:-inset-y-2.5 after:content-[''] hover:text-teal-600">
      <ArrowLeftIcon size={16} />
      Orders
    </Link>
  );
}

/** Shown while the order loads: same layout as Order details, with grey blocks. */
export function OrderDetailsSkeleton() {
  const block = "animate-pulse rounded-card bg-grey-100";
  return (
    <div className="flex flex-col gap-7" aria-busy="true">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex flex-col gap-1">
          <BackLink />
          <div className={cn(block, "h-[35px] w-[240px] sm:w-[280px]")} />
          <div className={cn(block, "h-5 w-[220px]")} />
        </div>
        <div className={cn(block, "h-[51px] w-[155px] rounded-full")} />
      </div>
      <div className={cn(block, "h-[90px]")} />
      <div className="flex flex-col gap-6 xl:flex-row">
        <div className={cn(block, "h-[301px] w-full xl:w-[708px]")} />
        <div className={cn(block, "h-[301px] xl:flex-1")} />
      </div>
    </div>
  );
}

/**
 * Figma: Order details. Opens from a row in Orders.
 * Orders go to print automatically, so there is nothing to confirm here.
 */
export async function OrderDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // TODO(api): GET /orders/:id
  const order = getOrderDetails(id);
  if (!order) notFound();

  const subtotal = order.unitPrice * order.quantity;

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex flex-col gap-1">
          <BackLink />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="type-page text-navy-900">Order #{order.id}</h1>
            <StatusBadge status={order.status} />
          </div>
          <p className="type-15 text-grey-600">
            From {order.store}, {order.receivedAt}
          </p>
        </div>
        <Button variant="outline" href={order.storeUrl} target="_blank" rel="noreferrer">
          View on {order.store}
        </Button>
      </div>

      <ol
        aria-label="Order progress"
        className="grid grid-cols-1 gap-4 rounded-card border border-grey-200 px-5 py-5 sm:grid-cols-2 md:flex md:justify-between xl:px-7 xl:py-6"
      >
        {order.timeline.map((step) => (
          <ProgressStep key={step.label} step={step} />
        ))}
      </ol>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="flex w-full flex-col gap-6 xl:w-[708px] xl:shrink-0">
          <section className="flex flex-col gap-3.5 rounded-card border border-grey-200 bg-white p-5 sm:p-6">
            <h2 className="type-card text-navy-900">Products</h2>
            <div className="flex items-center gap-3 sm:gap-4">
              <DesignTile size={88} src={demoImage(order.product)} className="max-sm:size-16!" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="type-item text-navy-900">{order.product}</p>
                <p className="type-14 text-grey-600">{order.model}</p>
                <Link href={`/batches/${order.batch.id}`} className="w-fit type-14-semibold text-teal-500 hover:text-teal-600">
                  From batch {order.batch.name}
                </Link>
              </div>
              <p className="shrink-0 type-15-semibold text-navy-900">
                {order.quantity} × {formatMoney(order.unitPrice)}
              </p>
            </div>
            <div className="h-px bg-grey-200" />
            <Row label="Product" value={formatMoney(subtotal)} />
            <Row label="Shipping" value={order.shipping === 0 ? "Free" : formatMoney(order.shipping)} />
            <div className="flex items-center justify-between">
              <span className="type-17-bold text-navy-900">Total</span>
              <span className="type-section text-navy-900">{formatMoney(order.total)}</span>
            </div>
          </section>

          <div className="flex items-center gap-2.5 rounded-card bg-teal-50 px-4 py-4 sm:px-5">
            <InfoIcon className="shrink-0 text-teal-500" />
            <p className="type-15 text-navy-900">Orders go to print automatically. You don’t need to do anything.</p>
          </div>
        </div>

        {/* Below 1280 px the side cards go under the products, two per row from 640 px. */}
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:flex xl:flex-1 xl:flex-col">
          <SideCard title="Customer">
            <p className="type-15-semibold text-navy-900">{order.customer}</p>
            <a href={`mailto:${order.email}`} className="w-fit break-all type-15 text-grey-600 hover:text-teal-500">
              {order.email}
            </a>
          </SideCard>
          <SideCard title="Shipping address">
            <address className="min-h-[92px] type-15 not-italic text-navy-900">
              {order.address.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
          </SideCard>
          <SideCard title="Tracking" className="sm:col-span-2 xl:col-span-1">
            {order.tracking ? (
              <>
                <p className="type-15-semibold text-navy-900">{order.tracking}</p>
                {/* TODO(api): link to the carrier's tracking page; the store's order page shows tracking for now. */}
                <a href={order.storeUrl} target="_blank" rel="noreferrer" className="w-fit type-14-bold text-teal-500 hover:text-teal-600">
                  Track package
                </a>
              </>
            ) : (
              <p className="type-15 text-grey-600">The tracking number shows up here when the order ships.</p>
            )}
          </SideCard>
        </div>
      </div>
    </div>
  );
}

function ProgressStep({ step }: { step: TimelineStep }) {
  return (
    <li className="flex items-center gap-3">
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full",
          step.done ? "bg-teal-500 text-white" : "border border-grey-200 bg-white",
        )}
      >
        {step.done && <CheckIcon />}
      </span>
      <span className="flex flex-col gap-0.5">
        <span className={cn("type-15-bold", step.done ? "text-navy-900" : "text-grey-600")}>{step.label}</span>
        <span className="type-13 text-grey-600">{step.time}</span>
      </span>
    </li>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="type-15 text-grey-600">{label}</span>
      <span className="type-15-semibold text-navy-900">{value}</span>
    </div>
  );
}

function SideCard({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <section className={cn("flex flex-col gap-3.5 rounded-card border border-grey-200 bg-white p-5 sm:p-6", className)}>
      <h2 className="type-card text-navy-900">{title}</h2>
      {children}
    </section>
  );
}
