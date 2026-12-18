import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentsScreen, PaymentsWithState } from "./_components/payments-screen";

export const metadata: Metadata = { title: "Payments" };

/**
 * Figma: Payments. Opens from My account and the footer.
 * `?state=empty` shows a new user who hasn't bought tokens yet.
 */
export default function PaymentsPage() {
  // TODO(api): fetch the token balance, saved card and payment history.
  return (
    <Suspense fallback={<PaymentsScreen />}>
      <PaymentsWithState />
    </Suspense>
  );
}
