"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CheckIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Checkbox, ChipGroup } from "@/components/ui/controls";
import { Input, fieldBox } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { formatNumber, type StoreChannel } from "@/lib/data";
import { useCreateBatch } from "./create-batch-context";
import { ProgressBar } from "./step-shell";

/* ------------------------------------------------------------------ Description */

/** Figma: Preview & publish – default description. "Edit" in a row opens the same window for one design. */
export function DescriptionModal() {
  const { descriptionModal, setDescriptionModal } = useCreateBatch();
  if (!descriptionModal.open) return null;
  return <DescriptionForm key={descriptionModal.designId ?? "default"} designId={descriptionModal.designId} onClose={() => setDescriptionModal({ open: false, designId: null })} />;
}

function DescriptionForm({ designId, onClose }: { designId: string | null; onClose: () => void }) {
  const toast = useToast();
  const {
    designs,
    models,
    productCount,
    defaultDescription,
    setDefaultDescription,
    saveDescriptionForNext,
    setSaveDescriptionForNext,
    customDescriptions,
    setCustomDescriptions,
  } = useCreateBatch();
  const design = designId ? designs.find((d) => d.id === designId) : null;
  const custom = designId ? customDescriptions[designId] : undefined;
  const [text, setText] = useState(custom ?? defaultDescription);
  const [saveForNext, setSaveForNext] = useState(saveDescriptionForNext);
  const [error, setError] = useState<string | null>(null);
  const textareaId = useId();

  const save = () => {
    if (!text.trim()) {
      setError("Write a description, or close this window to keep the old one.");
      return;
    }
    if (design) {
      setCustomDescriptions((all) => ({ ...all, [design.id]: text.trim() }));
    } else {
      setDefaultDescription(text.trim());
      setSaveDescriptionForNext(saveForNext);
      // TODO(api): PUT /settings/default-description when "Use this description for my next batches too" is on.
    }
    toast("Description saved");
    onClose();
  };

  const useDefault = () => {
    if (!design) return;
    setCustomDescriptions((all) => {
      const next = { ...all };
      delete next[design.id];
      return next;
    });
    toast("Default description is used again");
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      width={640}
      title={design ? "Description for this design" : "Default description"}
      description={
        design
          ? `Used for the ${models.length} ${models.length === 1 ? "product" : "products"} of “${design.title}”`
          : `Used for all ${formatNumber(productCount)} products in this batch`
      }
      actions={
        <>
          {design && custom !== undefined && (
            <Button variant="text" onClick={useDefault} className="mr-auto">
              Use the default description
            </Button>
          )}
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>Save description</Button>
        </>
      }
    >
      <div className="flex flex-col gap-2">
        <label htmlFor={textareaId} className="sr-only">
          Description
        </label>
        <textarea
          id={textareaId}
          autoFocus
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          rows={6}
          aria-invalid={error ? true : undefined}
          className={cn(
            fieldBox,
            "min-h-[160px] resize-y border-[1.5px] border-teal-500 px-4 py-3.5 type-15-paragraph focus:px-4 focus:py-3.5",
            error && "border-red-500 focus:border-red-500",
          )}
        />
        {error && (
          <p role="alert" className="type-13-semibold text-red-500">
            {error}
          </p>
        )}
      </div>
      <p className="type-14 text-grey-600">You can use {"{Design title}"} and {"{Phone model}"} – they are filled in for each product.</p>
      {!design && <Checkbox checked={saveForNext} onChange={setSaveForNext} label="Use this description for my next batches too" />}
    </Modal>
  );
}

/* ------------------------------------------------------------------ Connect a store */

/** "Connect a store" / "+ Connect another store" in step 3. The user connects a store without leaving the batch. */
export function ConnectStoreModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return open ? <ConnectStoreForm onClose={onClose} /> : null;
}

function ConnectStoreForm({ onClose }: { onClose: () => void }) {
  const { connectStore } = useCreateBatch();
  const [channel, setChannel] = useState<StoreChannel>("Shopify");
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const value = address.trim();
    if (!value) {
      setError(channel === "Shopify" ? "Enter your Shopify store address" : "Enter your eBay user ID");
      return;
    }
    connectStore(channel, value);
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      width={560}
      title="Connect a store"
      description="Your designs and titles stay here while you connect."
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Connect</Button>
        </>
      }
    >
      <ChipGroup
        label="Channel"
        options={[
          { value: "Shopify", label: "Shopify" },
          { value: "eBay", label: "eBay" },
        ]}
        value={channel}
        onChange={(c) => {
          setChannel(c);
          setError(null);
        }}
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Input
          autoFocus
          label={channel === "Shopify" ? "Shopify store address" : "eBay user ID"}
          placeholder={channel === "Shopify" ? "your-store.myshopify.com" : "your-ebay-name"}
          value={address}
          onChange={(e) => {
            setAddress(e.target.value);
            setError(null);
          }}
          error={error}
          hint={channel === "Shopify" ? "You will approve the Brandshipper app in Shopify." : "You will sign in to eBay and allow listing."}
        />
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ Publishing and result */

/** Figma: Preview & publish – publishing / done. Publishing runs in the background; the window can be closed. */
export function PublishModal({ onFix }: { onFix: () => void }) {
  const router = useRouter();
  const { publish, setPublishOpen, reset } = useCreateBatch();
  if (!publish.open || publish.status === "idle") return null;
  const close = () => setPublishOpen(false);

  if (publish.status === "publishing") {
    return (
      <Modal
        open
        onClose={close}
        width={560}
        title={`Publishing ${formatNumber(publish.total)} products`}
        description="This takes a few minutes for big batches"
        actions={
          <Button variant="outline" href="/batches">
            Go to Generated batches
          </Button>
        }
      >
        {publish.targets.map((t) => (
          <div key={t.storeId} className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <span className="type-item text-navy-900">{t.label}</span>
              <span className="type-15-semibold text-grey-600">
                {formatNumber(t.done)} / {formatNumber(t.total)}
              </span>
            </div>
            <ProgressBar value={t.done} max={t.total} label={`${t.label} progress`} />
          </div>
        ))}
        <p className="type-14 text-grey-600">You can close this window – publishing will continue. Progress is also shown in Generated batches.</p>
      </Modal>
    );
  }

  const failed = publish.targets.reduce((sum, t) => sum + t.failed, 0);
  const failedChannels = [...new Set(publish.targets.filter((t) => t.failed > 0).map((t) => t.label))];
  const createNew = () => {
    reset();
    router.push("/create");
  };

  return (
    <CenteredDialog onClose={close} title="Your products are live">
      <div className="flex w-full flex-col gap-2.5 rounded-card bg-grey-100 px-4 py-4 sm:px-5">
        {publish.targets.map((t) => (
          <div key={t.storeId} className="flex flex-wrap items-center justify-between gap-x-4 text-left">
            <span className="type-15-semibold text-navy-900">{t.label}</span>
            <span className={cn("type-15-bold", t.failed > 0 ? "text-red-500" : "text-green-500")}>
              {formatNumber(t.total - t.failed)} of {formatNumber(t.total)} published
            </span>
          </div>
        ))}
      </div>
      {failed > 0 ? (
        <p className="type-15 text-grey-600">
          {formatNumber(failed)} {failed === 1 ? "product was" : "products were"} not uploaded to {failedChannels.join(" and ")}. You can fix their titles and upload them
          again.
        </p>
      ) : (
        <p className="type-15 text-grey-600">Every product was uploaded. You can see them in Generated batches.</p>
      )}
      <div className="flex w-full flex-col-reverse items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
        {failed > 0 ? (
          <>
            <Button variant="outline" onClick={createNew}>
              Create new batch
            </Button>
            <Button
              onClick={() => {
                close();
                onFix();
              }}
            >
              Fix {formatNumber(failed)} {failed === 1 ? "product" : "products"}
            </Button>
          </>
        ) : (
          <Button onClick={createNew}>Create new batch</Button>
        )}
      </div>
    </CenteredDialog>
  );
}

/**
 * A pop-up with a big icon and centered text (Figma: Preview & publish – done).
 * The shared Modal always puts the title on the left with a cross, so this one is local.
 */
function CenteredDialog({ title, onClose, children }: { title: ReactNode; onClose: () => void; children: ReactNode }) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy-900/55 px-3 pb-10 pt-6 animate-fade-in sm:px-4 sm:pb-[120px] sm:pt-[120px] lg:pt-[220px]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative flex w-full max-w-[560px] flex-col items-center gap-5 rounded-popup bg-white px-6 pb-8 pt-10 text-center shadow-popup outline-none sm:px-10 sm:py-12"
      >
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 flex size-10 items-center justify-center text-[20px] leading-[27px] text-grey-600 hover:text-navy-900 sm:right-6 sm:top-5 sm:size-auto sm:px-1">
          ✕
        </button>
        <span className="flex size-[72px] items-center justify-center rounded-full bg-green-50 text-green-500">
          <CheckIcon size={32} />
        </span>
        <h2 id={titleId} className="type-page text-navy-900">
          {title}
        </h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}
