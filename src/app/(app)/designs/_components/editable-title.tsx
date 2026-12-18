"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A title that turns into a field when clicked ("Click a title to change it").
 * Enter or leaving the field saves, Esc cancels. Empty titles are not saved.
 */
export function EditableTitle({
  value,
  onSave,
  label,
  className,
  inputClassName,
  maxLength = 120,
  children,
}: {
  value: string;
  onSave: (value: string) => void;
  /** Accessible name, e.g. "Change the batch name". */
  label: string;
  className?: string;
  inputClassName?: string;
  maxLength?: number;
  /** Extra content after the text, such as an edit icon. */
  children?: ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const start = () => {
    setDraft(value);
    setEditing(true);
  };
  const finish = (save: boolean) => {
    setEditing(false);
    const next = draft.trim();
    if (save && next && next !== value) onSave(next);
  };

  if (editing) {
    return (
      <input
        aria-label={label}
        value={draft}
        maxLength={maxLength}
        autoFocus
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => finish(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") finish(true);
          if (e.key === "Escape") finish(false);
        }}
        className={cn(
          "w-full min-w-0 rounded-field border-[1.5px] border-teal-500 bg-white text-navy-900 outline-none focus-visible:outline-none",
          inputClassName,
        )}
      />
    );
  }

  return (
    <button type="button" onClick={start} title="Click to change" aria-label={`${label}: ${value}`} className={cn("group text-left", className)}>
      {value}
      {children}
    </button>
  );
}
