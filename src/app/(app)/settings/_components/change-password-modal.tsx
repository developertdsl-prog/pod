"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";

type Fields = { current: string; next: string; repeat: string };
type Errors = Partial<Record<keyof Fields, string>>;
const EMPTY: Fields = { current: "", next: "", repeat: "" };

function validate(v: Fields): Errors {
  const e: Errors = {};
  if (!v.current) e.current = "Enter your current password.";
  if (!v.next) e.next = "Enter a new password.";
  else if (v.next.length < 8) e.next = "Use at least 8 characters.";
  else if (v.next === v.current) e.next = "The new password must be different from the current one.";
  if (!v.repeat) e.repeat = "Repeat the new password.";
  else if (!e.next && v.repeat !== v.next) e.repeat = "The passwords don’t match.";
  return e;
}

/** Figma: Settings – Change password. Errors go under the fields and what the user typed stays. */
export function ChangePasswordModal({ open, onClose, onChanged }: { open: boolean; onClose: () => void; onChanged: () => void }) {
  const [values, setValues] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const set = (key: keyof Fields) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((all) => ({ ...all, [key]: undefined }));
  };

  function close() {
    setValues(EMPTY);
    setErrors({});
    setBusy(false);
    onClose();
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    // TODO(api): POST /account/password { current, next }. The server checks the current password
    // and may answer "wrong password": show that under "Current password".
    setTimeout(() => {
      setValues(EMPTY);
      setBusy(false);
      onChanged();
    }, 600);
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Change password"
      actions={
        <>
          <Button variant="text" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form="change-password" disabled={busy}>
            {busy ? "Saving…" : "Save password"}
          </Button>
        </>
      }
    >
      <form id="change-password" onSubmit={submit} noValidate className="flex flex-col gap-5">
        <Input
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={values.current}
          onChange={set("current")}
          error={errors.current}
        />
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={values.next}
          onChange={set("next")}
          error={errors.next}
        />
        <Input
          label="Repeat new password"
          type="password"
          autoComplete="new-password"
          value={values.repeat}
          onChange={set("repeat")}
          error={errors.repeat}
        />
      </form>
    </Modal>
  );
}
