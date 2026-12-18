"use client";

import type { ComponentProps, ReactNode } from "react";
import { CheckIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/** Figma: Chip. Filters, number of designs and case type. One can be selected. */
export function Chip({
  selected,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { selected?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-10 items-center rounded-full px-4 transition-colors",
        selected
          ? "border-[1.5px] border-teal-500 bg-teal-50 type-14-bold text-teal-500"
          : "border border-grey-200 bg-white type-14-semibold text-navy-900 hover:border-teal-500",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** A group of chips where exactly one can be selected. */
export function ChipGroup<T extends string | number>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: Array<{ value: T; label: ReactNode }>;
  value: T;
  onChange: (value: T) => void;
  label?: string;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-2.5", className)}>
      {options.map((o) => (
        <Chip key={String(o.value)} selected={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </Chip>
      ))}
    </div>
  );
}

/** Figma: Checkbox (20 × 20, teal when on). */
export function Checkbox({
  checked,
  onChange,
  label,
  className,
  ...props
}: Omit<ComponentProps<"input">, "onChange" | "type"> & { checked: boolean; onChange: (checked: boolean) => void; label?: ReactNode }) {
  return (
    <label className={cn("inline-flex cursor-pointer select-none items-center gap-2.5", className)}>
      <span className="relative inline-flex size-5 shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer absolute inset-0 cursor-pointer appearance-none rounded-[5px] border-[1.5px] border-grey-400 bg-white checked:border-teal-500 checked:bg-teal-500"
          {...props}
        />
        <CheckIcon size={13} className="pointer-events-none absolute left-[3.5px] top-[3.5px] hidden text-white peer-checked:block" />
      </span>
      {label && <span className="type-15 text-navy-900">{label}</span>}
    </label>
  );
}
