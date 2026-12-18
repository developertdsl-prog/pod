"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type MenuItem = { label: string; onSelect: () => void; danger?: boolean };

/** The "•••" button on a design batch card. Opens a small menu (Rename, Delete). Closes on outside click and Esc. */
export function MoreMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn("relative -mr-1 rounded-field px-1 type-12-bold after:absolute after:-inset-x-1.5 after:-inset-y-3 after:content-[''] tracking-[1px] transition-colors hover:text-navy-900", open ? "text-navy-900" : "text-grey-400")}
      >
        •••
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-[calc(100%+8px)] z-30 w-40 overflow-hidden rounded-dropdown border border-grey-200 bg-white py-1 shadow-dropdown animate-fade-in">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className={cn("block w-full px-5 py-3 text-left type-15-semibold hover:bg-grey-100", item.danger ? "text-red-500" : "text-navy-900")}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
