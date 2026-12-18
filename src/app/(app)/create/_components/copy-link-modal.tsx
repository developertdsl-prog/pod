"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";

/** Accepts "etsy.com/…" as well as "https://…". Returns null when it isn't a web link. */
function normaliseLink(value: string) {
  const raw = value.trim();
  if (!raw) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return url.hostname.includes(".") ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Figma: Generate with AI – copy from a link. A link to a picture or to a product page. */
export function CopyLinkModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (link: string) => void }) {
  return open ? <CopyLinkForm onClose={onClose} onAdd={onAdd} /> : null;
}

function CopyLinkForm({ onClose, onAdd }: { onClose: () => void; onAdd: (link: string) => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const link = normaliseLink(value);
    if (!link) {
      setError("Paste a link to a picture or a product page, for example https://www.etsy.com/listing/…");
      return;
    }
    // TODO(api): the AI service reads the picture or the product page when the designs are generated.
    onAdd(link);
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      width={560}
      title="Copy from a link"
      description="Paste a link to a picture or a product page. AI will make similar designs."
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Add link</Button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex flex-col gap-5"
      >
        <Input
          label="Link"
          type="url"
          inputMode="url"
          autoFocus
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          placeholder="https://www.etsy.com/listing/…"
          error={error}
        />
        <p className="type-13 text-grey-600">Use only pictures you have the rights to.</p>
      </form>
    </Modal>
  );
}
