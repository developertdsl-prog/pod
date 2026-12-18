import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type LabelTone = "teal" | "coral" | "green" | "red" | "grey";

const labelTones: Record<LabelTone, string> = {
  teal: "bg-teal-50 text-teal-700",
  coral: "bg-coral-50 text-coral-700",
  green: "bg-green-50 text-green-700",
  red: "bg-red-50 text-red-500",
  grey: "bg-grey-100 text-grey-600",
};

/** Figma: Label. Short status text. Green is good, red is an error, teal is neutral, coral is AI. */
export function Label({ tone = "teal", className, children }: { tone?: LabelTone; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 type-12-bold", labelTones[tone], className)}>
      {children}
    </span>
  );
}

export type Status = "New" | "Processing" | "Shipped" | "Delivered" | "Published" | "Failed";

const statusTones: Record<Status, { bg: string; dot: string; text: string }> = {
  New: { bg: "bg-coral-50", dot: "bg-coral-500", text: "text-coral-500" },
  Processing: { bg: "bg-teal-50", dot: "bg-teal-500", text: "text-teal-500" },
  Shipped: { bg: "bg-teal-50", dot: "bg-teal-500", text: "text-teal-500" },
  Delivered: { bg: "bg-green-50", dot: "bg-green-500", text: "text-green-500" },
  Published: { bg: "bg-green-50", dot: "bg-green-500", text: "text-green-500" },
  Failed: { bg: "bg-red-50", dot: "bg-red-500", text: "text-red-500" },
};

/** Figma: Status badge. Order and product statuses. */
export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const t = statusTones[status];
  return (
    <span className={cn("inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 type-13-bold", t.bg, t.text, className)}>
      <span className={cn("size-1.5 rounded-full", t.dot)} aria-hidden="true" />
      {status}
    </span>
  );
}
