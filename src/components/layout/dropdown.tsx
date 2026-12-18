"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A header button that opens a dropdown panel. Closes on outside click, Esc and navigation. */
export function HeaderDropdown({
  label,
  button,
  width,
  children,
}: {
  label: string;
  button: ReactNode;
  width: number;
  children: (close: () => void) => ReactNode;
}) {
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
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        className={cn("flex items-center gap-2 type-14-semibold text-white transition-opacity hover:opacity-100", open ? "opacity-100" : "opacity-85")}
      >
        {button}
      </button>
      {open && (
        <div
          style={{ "--dropdown-width": `${width}px` } as CSSProperties}
          className="fixed inset-x-3 top-[70px] z-40 max-h-[calc(100dvh-86px)] overflow-y-auto rounded-dropdown border border-grey-200 bg-white shadow-dropdown animate-fade-in sm:absolute sm:inset-x-auto sm:-right-2 sm:top-[calc(100%+28px)] sm:w-(--dropdown-width)"
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
