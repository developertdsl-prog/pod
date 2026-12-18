import type { Metadata } from "next";
import { Suspense } from "react";
import { ChannelsScreen, ChannelsWithState } from "./_components/channels-screen";

export const metadata: Metadata = { title: "Channels" };

/**
 * Figma: Channels. One account can have several Shopify and eBay stores.
 * `?state=no-stores` shows the page before the first store is connected;
 * `?state=connect-shopify` and `?state=disconnect` open those pop-ups.
 */
export default function ChannelsPage() {
  return (
    <Suspense fallback={<ChannelsScreen />}>
      <ChannelsWithState />
    </Suspense>
  );
}
