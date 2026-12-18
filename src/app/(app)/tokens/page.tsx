import type { Metadata } from "next";
import { Suspense } from "react";
import { BuyTokens, BuyTokensWithState } from "./_components/buy-tokens";

export const metadata: Metadata = { title: "Buy tokens" };

/**
 * Figma: Buy tokens. Opens from the Buy tokens button and My account.
 * `?state=success` and `?state=failed` show the payment results directly.
 */
export default function BuyTokensPage() {
  return (
    <Suspense fallback={<BuyTokens />}>
      <BuyTokensWithState />
    </Suspense>
  );
}
