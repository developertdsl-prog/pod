"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  /** Buttons row, aligned right (Figma: Actions). */
  actions?: ReactNode;
  /** 520 to 640 px wide. */
  width?: number;
  className?: string;
  children?: ReactNode;
};

/**
 * Figma: pop-up window. Centered over navy/900 at 55% opacity, 40 px padding, 12 px radius.
 * Closes with the cross, the Cancel button (pass onClose to it) and the Esc key.
 */
export function Modal({ open, onClose, title, description, actions, width = 520, className, children }: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy-900/55 px-4 py-[120px] animate-fade-in" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{ maxWidth: width }}
        className={cn("flex w-full flex-col gap-5 rounded-popup bg-white p-10 shadow-popup outline-none", className)}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h2 id={titleId} className="type-popup text-navy-900">
              {title}
            </h2>
            {description && <p className="type-15 text-grey-600">{description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 -mt-0.5 shrink-0 px-1 text-[20px] leading-[27px] text-grey-600 hover:text-navy-900">
            ✕
          </button>
        </div>
        {children}
        {actions && <div className="flex items-center justify-end gap-4">{actions}</div>}
      </div>
    </div>,
    document.body,
  );
}
