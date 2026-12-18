import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Label, StatusBadge } from "@/components/ui/badges";
import { DesignTile, Panel, PhoneCase, StatCard, TextLink } from "@/components/ui/cards";
import { formatMoney, formatNumber, generatedBatches, notUploaded, orders, stores, topProducts, user } from "@/lib/data";
import { demoImage } from "@/lib/demo-images";

/** Figma: Dashboard. Opens after login, from the menu and the footer. */
export function ReturningDashboard() {
  const failed = generatedBatches.reduce((sum, b) => sum + notUploaded(b), 0);
  const recentOrders = orders.slice(0, 3);
  const recentBatches = generatedBatches.slice(0, 3);

  return (
    <div className="flex flex-col gap-7">
      <section className="flex flex-col items-start gap-5 rounded-popup bg-teal-500 px-6 py-7 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-10 sm:py-9">
        <div className="flex flex-col gap-2 text-white">
          <h1 className="type-banner">Welcome back, {user.firstName}</h1>
          <p className="type-17-semibold">You have 12 new orders</p>
        </div>
        <Button href="/create">Create batch</Button>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
        <StatCard title="Products live" value="3,200" valueClassName="text-teal-500" note={`In ${stores.length} stores`} />
        <StatCard title="New orders" value={12} valueClassName="text-coral-500" note="Sent to print automatically" />
        <StatCard title="Not uploaded" value={failed} valueClassName="text-red-500" note="Fix in Generated batches" noteHref="/batches" />
        <StatCard title="AI tokens" value={formatNumber(user.tokens)} note="Buy tokens" noteHref="/tokens" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Recent orders" action={<TextLink href="/orders">See all</TextLink>}>
          <ul>
            {recentOrders.map((o) => (
              <li key={o.id}>
                <Link href={`/orders/${o.id}`} className="flex items-center gap-3 border-t border-grey-200 py-3 hover:bg-grey-100/60">
                  <DesignTile size={44} src={demoImage(o.product)} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="type-14-semibold text-navy-900">{o.product}</span>
                    <span className="type-13 text-grey-600">
                      #{o.id}, {o.customer}, {formatMoney(o.total)}
                    </span>
                  </span>
                  <StatusBadge status={o.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Recent batches" action={<TextLink href="/batches">See all</TextLink>}>
          <ul>
            {recentBatches.map((b) => {
              const missing = notUploaded(b);
              return (
                <li key={b.id}>
                  <Link href={`/batches/${b.id}`} className="flex items-center gap-3 border-t border-grey-200 py-3 hover:bg-grey-100/60">
                    <DesignTile size={44} src={demoImage(b.name)} />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="type-14-semibold text-navy-900">{b.name}</span>
                      <span className="type-13 text-grey-600">
                        {formatNumber(b.products)} products, {b.shortDate}
                      </span>
                    </span>
                    {b.uploading ? (
                      <Label tone="teal">Uploading...</Label>
                    ) : missing > 0 ? (
                      <Label tone="red">{missing} not uploaded</Label>
                    ) : (
                      <Label tone="green">All uploaded</Label>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>

      <section className="flex flex-col gap-5">
        <h2 className="type-section text-navy-900">Top selling products</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
          {topProducts.map((p) => (
            <div key={p.name} className="flex flex-col items-center gap-1.5 rounded-card border border-grey-200 p-3 sm:p-5">
              <PhoneCase src={demoImage(p.name)} />
              <div className="flex flex-col items-center gap-[3px] py-2.5 text-center">
                <p className="type-15-bold text-navy-900">{p.name}</p>
                <p className="type-13 text-grey-600">{p.model}</p>
                <p className="type-14-semibold text-teal-500">{p.sold} sold this month</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
