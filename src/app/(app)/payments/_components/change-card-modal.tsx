"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/badges";
import { Modal } from "@/components/ui/modal";

/**
 * Mock "Change card" / "Add card". No card details are collected in this app:
 * the card is entered on the payment provider's secure page.
 * TODO(api): use the payment provider's hosted checkout (or its card-update page) and come back with the result.
 */
export function ChangeCardModal({
  open,
  mode = "change",
  onClose,
  onDone,
}: {
  open: boolean;
  mode?: "change" | "add";
  onClose: () => void;
  onDone: () => void;
}) {
  const [busy, setBusy] = useState(false);

  function continueToProvider() {
    setBusy(true);
    // Mock: pretend the provider page was opened and the card was saved.
    setTimeout(() => {
      setBusy(false);
      onDone();
    }, 900);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === "add" ? "Add card" : "Change card"}
      description="You enter the card on our payment provider’s secure page. We never see or store the card number."
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={continueToProvider} disabled={busy}>
            {busy ? "Opening…" : "Continue to secure page"}
          </Button>
        </>
      }
    >
      <Label tone="coral" className="w-fit">
        Demo only: no real card or payment is processed
      </Label>
    </Modal>
  );
}
