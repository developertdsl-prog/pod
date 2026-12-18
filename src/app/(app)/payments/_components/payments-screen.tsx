"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeftIcon, TokenIcon } from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { Label } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/cards";
import { SearchField } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { formatMoney, formatNumber, user } from "@/lib/data";
import { PAYMENTS_PER_PAGE, paymentCard, payments as allPayments, type Payment, type PaymentCard } from "@/lib/mock/account";
import { Pagination } from "../../orders/_components/pagination";
import { ChangeCardModal } from "./change-card-modal";

/** Balance and card boxes. On phones the button drops under the text when it doesn't fit. */
const SUMMARY_CARD = "flex flex-wrap items-center justify-between gap-4 rounded-card bg-grey-100 px-5 py-5 sm:px-7 xl:flex-nowrap xl:py-[26px]";

type Account = { tokens: number; card: PaymentCard | null; payments: Payment[] };

const DEFAULT_ACCOUNT: Account = { tokens: user.tokens, card: paymentCard, payments: allPayments };
const NEW_ACCOUNT: Account = { tokens: 0, card: null, payments: [] };

/** Reads `?state=empty` (a new user who hasn't bought tokens yet). Must be rendered inside <Suspense>. */
export function PaymentsWithState() {
  const state = useSearchParams().get("state");
  return <PaymentsScreen key={state ?? "default"} account={state === "empty" ? NEW_ACCOUNT : DEFAULT_ACCOUNT} />;
}

/** Figma: Payments and Payments – empty. Balance and card on top, history below. */
export function PaymentsScreen({ account = DEFAULT_ACCOUNT }: { account?: Account }) {
  const toast = useToast();
  const [card, setCard] = useState(account.card);
  const [cardModal, setCardModal] = useState(false);

  return (
    <div className="flex flex-col gap-7">
      <PageHeader title="Payments" subtitle="Your tokens, card and payment history" />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:gap-6">
        <div className={SUMMARY_CARD}>
          <div className="flex flex-col gap-1">
            <p className="type-15-semibold text-grey-600">AI tokens</p>
            <p className="type-number-big text-coral-500">{formatNumber(account.tokens)}</p>
            <p className="type-14 text-grey-600">1 token = 1 design</p>
          </div>
          <Button href="/tokens">Buy tokens</Button>
        </div>

        <div className={SUMMARY_CARD}>
          <div className="flex flex-col gap-1">
            <p className="type-15-semibold text-grey-600">Payment card</p>
            <p className="type-empty text-navy-900">{card ? `${card.brand} •••• ${card.last4}` : "No card yet"}</p>
            <p className="type-14 text-grey-600">{card ? `Expires ${card.expires}` : "Added with your first payment"}</p>
          </div>
          <Button variant="outline" onClick={() => setCardModal(true)}>
            {card ? "Change card" : "Add card"}
          </Button>
        </div>
      </div>

      {account.payments.length === 0 ? (
        <EmptyState
          icon={<TokenIcon size={38} />}
          title="No payments yet"
          text="Your token purchases and invoices will show up here."
          actions={
            <Button variant="outline" href="/tokens" iconLeft={<ArrowLeftIcon />}>
              Buy tokens
            </Button>
          }
        />
      ) : (
        <PaymentHistory payments={account.payments} />
      )}

      <ChangeCardModal
        open={cardModal}
        mode={card ? "change" : "add"}
        onClose={() => setCardModal(false)}
        onDone={() => {
          setCardModal(false);
          setCard(paymentCard);
          toast(card ? "Card changed" : "Card added");
        }}
      />
    </div>
  );
}

function PaymentHistory({ payments }: { payments: Payment[] }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter((p) =>
      [p.date, `${formatNumber(p.tokens)} tokens`, `${p.tokens} tokens`, formatMoney(p.amount), p.status].some((v) => v.toLowerCase().includes(q)),
    );
  }, [payments, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAYMENTS_PER_PAGE));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * PAYMENTS_PER_PAGE, current * PAYMENTS_PER_PAGE);

  return (
    <>
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="type-section text-navy-900">Payment history</h2>
        <SearchField
          placeholder="Search payments"
          aria-label="Search payments"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {/* Below 1280 px: one card per payment instead of the 6-column table. */}
      <ul aria-label="Payment history" className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 xl:hidden">
        {rows.map((p) => (
          <li key={p.id} className="flex flex-col gap-2 rounded-card border border-grey-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="type-14-bold text-navy-900">{formatNumber(p.tokens)} tokens</span>
              <span className="type-15-bold text-navy-900">{formatMoney(p.amount)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="min-w-0 type-13 text-grey-600">
                {p.date} · {paymentCard.brand} •••• {paymentCard.last4}
              </span>
              <Label tone={p.status === "Paid" ? "green" : "red"}>{p.status}</Label>
            </div>
            {p.status === "Paid" && (
              <button
                type="button"
                onClick={() => downloadInvoice(p)}
                className="-mb-2 flex h-10 w-fit items-center type-14-bold text-teal-500 hover:text-teal-600"
              >
                Download invoice
              </button>
            )}
          </li>
        ))}
        {rows.length === 0 && (
          <li className="rounded-card border border-grey-200 px-5 py-10 text-center type-15 text-grey-600 md:col-span-2">
            No payments found for “{query.trim()}”.
          </li>
        )}
      </ul>

      <div className="hidden overflow-x-auto rounded-card border border-grey-200 xl:block">
        <table className="w-full table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[206px]" />
            <col className="w-[296px]" />
            <col className="w-[206px]" />
            <col className="w-[126px]" />
            <col className="w-[126px]" />
            <col />
          </colgroup>
          <thead className="bg-grey-100">
            <tr className="type-13-bold text-grey-600">
              <th className="py-3 pl-5 pr-4 font-bold">Date</th>
              <th className="py-3 pr-4 font-bold">What</th>
              <th className="py-3 pr-4 font-bold">Card</th>
              <th className="py-3 pr-4 font-bold">Amount</th>
              <th className="py-3 pr-4 font-bold">Status</th>
              <th className="py-3 pr-5 font-bold">
                <span className="sr-only">Invoice</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="h-[49px] border-t border-grey-200 type-14 text-navy-900">
                <td className="pl-5 pr-4">{p.date}</td>
                <td className="pr-4">{formatNumber(p.tokens)} tokens</td>
                <td className="pr-4">
                  {paymentCard.brand} •••• {paymentCard.last4}
                </td>
                <td className="pr-4">{formatMoney(p.amount)}</td>
                <td className="pr-4">
                  <Label tone={p.status === "Paid" ? "green" : "red"}>{p.status}</Label>
                </td>
                <td className="pr-5">
                  {p.status === "Paid" && (
                    <button type="button" onClick={() => downloadInvoice(p)} className="type-14-bold text-teal-500 hover:text-teal-600">
                      Invoice
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr className="border-t border-grey-200">
                <td colSpan={6} className="px-5 py-10 text-center type-15 text-grey-600">
                  No payments found for “{query.trim()}”.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={current} pageSize={PAYMENTS_PER_PAGE} total={filtered.length} noun="payments" onPageChange={setPage} size="lg" />
    </>
  );
}

/** Mock invoice as a text file. TODO(api): download the PDF invoice from the payment provider. */
function downloadInvoice(p: Payment) {
  const text = [
    "Brandshipper – Invoice (demo)",
    "",
    `Date: ${p.date}`,
    `Item: ${formatNumber(p.tokens)} AI tokens`,
    `Card: ${paymentCard.brand} •••• ${paymentCard.last4}`,
    `Amount: ${formatMoney(p.amount)}`,
    `Status: ${p.status}`,
  ].join("\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `invoice-${p.id}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}
