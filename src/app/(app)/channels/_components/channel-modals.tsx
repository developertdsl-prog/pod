"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { formatNumber, type StoreChannel } from "@/lib/data";
import { channelInfo, type ChannelStore } from "@/lib/mock/account";
import { ChannelLogo } from "./channel-logo";

/**
 * The shared Modal portals into document.body, which doesn't exist during server rendering.
 * Pop-ups opened from `?state=` are open on the first render, so only open them after hydration.
 */
function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function newStore(channel: StoreChannel, name: string, url: string): ChannelStore {
  return { id: `${channel}-${name}`, name, channel, url, products: 0, connectedAt: "Today", failedToImport: 0, lastSync: "Just now" };
}

/** Pick Shopify or eBay. One account can have several stores of each. */
export function AddStoreModal({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (c: StoreChannel) => void }) {
  const mounted = useMounted();
  return (
    <Modal
      open={mounted && open}
      onClose={onClose}
      title="Add another store"
      description="You can connect several Shopify and eBay stores."
      actions={
        <Button variant="text" onClick={onClose}>
          Cancel
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        {(["Shopify", "eBay"] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onPick(c)}
            className="flex items-center gap-4 rounded-card border border-grey-200 p-4 text-left transition-colors hover:border-teal-500 hover:bg-teal-50"
          >
            <ChannelLogo channel={c} />
            <span className="flex flex-col gap-0.5">
              <span className="type-item text-navy-900">{channelInfo[c].name}</span>
              <span className="type-14 text-grey-600">{channelInfo[c].pitch}</span>
            </span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

/** Turns "my-store", "https://my-store.myshopify.com/admin" etc. into "my-store.myshopify.com". */
function normalizeShopifyAddress(raw: string) {
  let v = raw.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  if (v && !v.includes(".")) v += ".myshopify.com";
  return v;
}

function validateShopifyAddress(raw: string, stores: ChannelStore[]) {
  if (!raw.trim()) return "Enter your store address.";
  const address = normalizeShopifyAddress(raw);
  if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(address)) return "Enter an address like my-store.myshopify.com.";
  if (stores.some((s) => s.channel === "Shopify" && s.url === address)) return "This store is already connected.";
  return null;
}

/** Figma: Channels – Connect Shopify. Store address, then the Shopify login and access page, then back here. */
export function ConnectShopifyModal({
  open,
  stores,
  onClose,
  onConnected,
}: {
  open: boolean;
  stores: ChannelStore[];
  onClose: () => void;
  onConnected: (store: ChannelStore) => void;
}) {
  const mounted = useMounted();
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function close() {
    setAddress("");
    setError(null);
    setBusy(false);
    onClose();
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const problem = validateShopifyAddress(address, stores);
    setError(problem);
    if (problem) return; // keep what the user typed
    const url = normalizeShopifyAddress(address);
    setBusy(true);
    // TODO(api): redirect to Shopify OAuth (https://{url}/admin/oauth/authorize?...) and finish on the callback.
    setTimeout(() => {
      setAddress("");
      setBusy(false);
      onConnected(newStore("Shopify", url.replace(".myshopify.com", ""), url));
    }, 1000);
  }

  return (
    <Modal
      open={mounted && open}
      onClose={close}
      title="Connect Shopify"
      description="Enter your store address. Then log in to Shopify and allow access."
      actions={
        <>
          <Button variant="text" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form="connect-shopify" disabled={busy}>
            {busy ? "Connecting…" : "Continue to Shopify"}
          </Button>
        </>
      }
    >
      <form id="connect-shopify" onSubmit={submit} noValidate>
        <Input
          label="Store address"
          placeholder="my-store.myshopify.com"
          autoComplete="url"
          autoFocus
          value={address}
          error={error}
          onChange={(e) => {
            setAddress(e.target.value);
            if (error) setError(null);
          }}
        />
      </form>
    </Modal>
  );
}

/** eBay works like Shopify, without the address field: log in to eBay, allow access, come back. */
export function ConnectEbayModal({
  open,
  stores,
  onClose,
  onConnected,
}: {
  open: boolean;
  stores: ChannelStore[];
  onClose: () => void;
  onConnected: (store: ChannelStore) => void;
}) {
  const mounted = useMounted();
  const [busy, setBusy] = useState(false);

  function connect() {
    setBusy(true);
    // TODO(api): redirect to eBay OAuth consent and finish on the callback; eBay returns the account name.
    setTimeout(() => {
      setBusy(false);
      const n = stores.filter((s) => s.channel === "eBay").length + 1;
      const name = `ebay-store-${n}`;
      onConnected(newStore("eBay", name, `ebay.com/str/${name}`));
    }, 1000);
  }

  return (
    <Modal
      open={mounted && open}
      onClose={onClose}
      title="Connect eBay"
      description="Log in to eBay and allow access. Then you come back here."
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={connect} disabled={busy}>
            {busy ? "Connecting…" : "Continue to eBay"}
          </Button>
        </>
      }
    />
  );
}

/** Figma: Channels – Disconnect store. Explains what happens to products and orders. */
export function DisconnectModal({
  store,
  onClose,
  onConfirm,
}: {
  store: ChannelStore | null;
  onClose: () => void;
  onConfirm: (store: ChannelStore) => void;
}) {
  const mounted = useMounted();
  return (
    <Modal
      open={mounted && !!store}
      onClose={onClose}
      title={store ? `Disconnect ${store.name}?` : ""}
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => store && onConfirm(store)}>
            Disconnect
          </Button>
        </>
      }
    >
      {store && (
        <p className="type-15 text-navy-900">
          Your {formatNumber(store.products)} products will stay in your {store.channel} store, but new batches won’t be published there and
          orders won’t show up here.
        </p>
      )}
    </Modal>
  );
}
