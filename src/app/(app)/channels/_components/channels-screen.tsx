"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { InfoIcon } from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { Label } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { formatNumber, type StoreChannel } from "@/lib/data";
import { channelInfo, channelStores, type ChannelStore } from "@/lib/mock/account";
import { ChannelLogo } from "./channel-logo";
import { AddStoreModal, ConnectEbayModal, ConnectShopifyModal, DisconnectModal } from "./channel-modals";

type Dialog = { kind: "none" } | { kind: "add" } | { kind: "connect"; channel: StoreChannel } | { kind: "disconnect"; store: ChannelStore };

const CHANNELS: StoreChannel[] = ["Shopify", "eBay"];

/**
 * Reads `?state=`: `no-stores` (before the first store is connected), `connect-shopify` and
 * `disconnect` (open those pop-ups). Must be rendered inside <Suspense>.
 */
export function ChannelsWithState() {
  const state = useSearchParams().get("state");
  return <ChannelsScreen key={state ?? "default"} state={state} />;
}

/** Figma: Channels, with no stores yet, Connect Shopify and Disconnect store. */
export function ChannelsScreen({ state = null }: { state?: string | null }) {
  const toast = useToast();
  const [stores, setStores] = useState<ChannelStore[]>(state === "no-stores" ? [] : channelStores);
  const [dialog, setDialog] = useState<Dialog>(() => {
    if (state === "connect-shopify") return { kind: "connect", channel: "Shopify" };
    if (state === "connect-ebay") return { kind: "connect", channel: "eBay" };
    if (state === "disconnect" && channelStores[0]) return { kind: "disconnect", store: channelStores[0] };
    return { kind: "none" };
  });
  const close = () => setDialog({ kind: "none" });

  const missing = CHANNELS.filter((c) => !stores.some((s) => s.channel === c));

  function connected(store: ChannelStore) {
    setStores((all) => [...all, store]);
    close();
    toast("Store connected");
  }

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        title="Channels"
        subtitle="Connect your stores to publish products"
        actions={
          stores.length > 0 && (
            <Button variant="outline" onClick={() => setDialog({ kind: "add" })}>
              Add another store
            </Button>
          )
        }
      />

      <div className="flex flex-col gap-5">
        {stores.map((s) => (
          <StoreCard key={s.id} store={s} onDisconnect={() => setDialog({ kind: "disconnect", store: s })} />
        ))}
        {missing.map((c) => (
          <NotConnectedCard key={c} channel={c} primary={c === "Shopify"} onConnect={() => setDialog({ kind: "connect", channel: c })} />
        ))}
      </div>

      {stores.length > 0 && (
        <div className="flex items-center gap-2.5 rounded-card bg-teal-50 px-4 py-4 sm:px-5">
          <InfoIcon size={18} className="shrink-0 text-teal-500" />
          <p className="type-15 text-navy-900">
            Products go to all connected stores. You can choose stores for each batch on the Preview &amp; publish step.
          </p>
        </div>
      )}

      <AddStoreModal open={dialog.kind === "add"} onClose={close} onPick={(channel) => setDialog({ kind: "connect", channel })} />
      <ConnectShopifyModal
        open={dialog.kind === "connect" && dialog.channel === "Shopify"}
        stores={stores}
        onClose={close}
        onConnected={connected}
      />
      <ConnectEbayModal
        open={dialog.kind === "connect" && dialog.channel === "eBay"}
        stores={stores}
        onClose={close}
        onConnected={connected}
      />
      <DisconnectModal
        store={dialog.kind === "disconnect" ? dialog.store : null}
        onClose={close}
        onConfirm={(store) => {
          // TODO(api): DELETE /channels/:id
          setStores((all) => all.filter((s) => s.id !== store.id));
          close();
          toast("Store disconnected");
        }}
      />
    </div>
  );
}

function StatusLabel({ connected }: { connected: boolean }) {
  return (
    <Label tone={connected ? "green" : "grey"}>
      <span className={cn("size-[7px] rounded-full", connected ? "bg-green-700" : "bg-grey-600")} aria-hidden="true" />
      {connected ? "Connected" : "Not connected"}
    </Label>
  );
}

function StoreCard({ store, onDisconnect }: { store: ChannelStore; onDisconnect: () => void }) {
  return (
    <section
      aria-label={`${store.channel} store ${store.name}`}
      className="flex flex-col gap-5 rounded-card border border-grey-200 bg-white p-5 sm:p-6 xl:flex-row xl:items-center xl:gap-6 xl:p-7"
    >
      {/* Below 1280 px the buttons go under the store details. */}
      <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center sm:gap-6">
        <ChannelLogo channel={store.channel} />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="type-section text-navy-900">{channelInfo[store.channel].name}</h2>
            <StatusLabel connected />
          </div>
          <p className="break-all type-15 text-grey-600">{store.channel === "Shopify" ? store.url : store.name}</p>
          <dl className="flex flex-wrap gap-x-6 gap-y-2 sm:gap-x-8">
            <Stat label="Products published" value={formatNumber(store.products)} />
            <Stat
              label="Failed to import"
              value={
                store.failedToImport > 0 ? (
                  <Link href="/batches" title="Fix in Generated batches" className="hover:text-teal-500 hover:underline">
                    {formatNumber(store.failedToImport)}
                  </Link>
                ) : (
                  "0"
                )
              }
            />
            <Stat label="Last sync" value={store.lastSync} />
          </dl>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-grey-200 pt-4 sm:justify-end xl:border-0 xl:pt-0">
        <button
          type="button"
          onClick={onDisconnect}
          className="relative type-15-bold text-red-500 after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] hover:opacity-80"
        >
          Disconnect
        </button>
        {/* TODO(api): store settings page (price rules, collections) when it is designed. */}
        <Button variant="outline" href="/settings">
          Settings
        </Button>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="whitespace-nowrap type-13-semibold text-grey-600">{label}</dt>
      <dd className="text-[16px] font-bold leading-[22px] text-navy-900">{value}</dd>
    </div>
  );
}

function NotConnectedCard({ channel, primary, onConnect }: { channel: StoreChannel; primary: boolean; onConnect: () => void }) {
  return (
    <section
      aria-label={`${channel}, not connected`}
      className="flex flex-col gap-5 rounded-card border border-grey-200 bg-white p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6 xl:p-7"
    >
      <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center sm:gap-6">
        <ChannelLogo channel={channel} />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="type-section text-navy-900">{channelInfo[channel].name}</h2>
            <StatusLabel connected={false} />
          </div>
          <p className="type-15 text-grey-600">{channelInfo[channel].pitch}</p>
        </div>
      </div>
      <Button variant={primary ? "primary" : "outline"} onClick={onConnect} className="w-full sm:w-auto">
        Connect {channel}
      </Button>
    </section>
  );
}
