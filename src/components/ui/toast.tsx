"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CheckIcon } from "@/components/icons";

type Toast = { id: number; message: string };

const ToastContext = createContext<(message: string) => void>(() => {});

/** Show a short confirmation such as "Changes saved". Top right, 3 seconds. */
export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const show = useCallback((message: string) => {
    const id = ++nextId.current;
    setToasts((t) => [...t, { id, message }]);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed left-3 right-3 top-[76px] z-[60] flex flex-col items-end gap-3 sm:left-auto sm:right-10 sm:top-[88px]">
        {toasts.map((t) => (
          <ToastItem key={t.id} message={t.message} onDone={() => setToasts((all) => all.filter((x) => x.id !== t.id))} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ message, onDone }: { message: string; onDone: () => void }) {
  // Keep the latest callback without restarting the 3-second timer on re-renders.
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);
  useEffect(() => {
    const timer = setTimeout(() => onDoneRef.current(), 3000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div role="status" className="flex items-center gap-3 rounded-card bg-navy-900 px-5 py-4 text-white shadow-toast animate-toast-in">
      <CheckIcon size={18} className="text-white" />
      <span className="type-15-bold">{message}</span>
    </div>
  );
}
