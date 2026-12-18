"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { fieldBoxError, Input } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/cn";
import { useFocusField } from "@/app/(app)/designs/_components/use-focus-field";
import { EBAY_NAME_LIMIT, productName, type BatchProduct } from "@/lib/mock/batches";

/**
 * Figma: Batch details – fix title. eBay checks the whole product name ({Design title} – {Phone model} {Case type}),
 * so the counter counts the full name. "Save and upload" turns on when it fits.
 */
export function FixTitleModal({
  product,
  onClose,
  onSave,
}: {
  product: BatchProduct | null;
  onClose: () => void;
  onSave: (product: BatchProduct, title: string) => void;
}) {
  return (
    <Modal open={!!product} onClose={onClose} width={640} title="Fix the title" description={`eBay allows up to ${EBAY_NAME_LIMIT} characters in a product name.`}>
      {product && <FixTitleForm key={product.id} product={product} onClose={onClose} onSave={onSave} />}
    </Modal>
  );
}

function FixTitleForm({ product, onClose, onSave }: { product: BatchProduct; onClose: () => void; onSave: (product: BatchProduct, title: string) => void }) {
  const [title, setTitle] = useState(product.title);
  const focusTitle = useFocusField<HTMLInputElement>(false);
  const trimmed = title.trim();
  const name = productName(trimmed, product.model);
  const tooLong = name.length > EBAY_NAME_LIMIT;
  const unchangedDuplicate = product.reason === "duplicate" && trimmed === product.title;
  const canSave = !!trimmed && !tooLong && !unchangedDuplicate;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (canSave) onSave(product, trimmed);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <Input
        ref={focusTitle}
        label="Design title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-invalid={tooLong || undefined}
        aria-describedby="fix-title-counter"
        className={cn(tooLong && cn(fieldBoxError, "border-red-500!"))}
      />
      <p id="fix-title-counter" aria-live="polite" className={cn("type-13-semibold", tooLong ? "text-red-500" : "text-grey-600")}>
        {name.length} of {EBAY_NAME_LIMIT} characters with the phone model.
        {tooLong ? " Make it shorter." : unchangedDuplicate ? " The same listing already exists, change the title." : ""}
      </p>
      <div className="flex flex-col gap-1 rounded-card bg-grey-100 px-[18px] py-3.5">
        <p className="type-13-semibold text-grey-600">Product name</p>
        <p className="type-15-paragraph text-navy-900">{name}</p>
      </div>
      <div className="flex items-center justify-end gap-4">
        <Button variant="text" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={!canSave}>
          Save and upload
        </Button>
      </div>
    </form>
  );
}
