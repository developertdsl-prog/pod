"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { SearchIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/** Shared box styles for inputs, selects and textareas (Figma: Input → Field). */
export const fieldBox =
  "w-full rounded-field border border-grey-200 bg-white px-3.5 py-3 type-15 text-navy-900 outline-none transition-colors placeholder:text-grey-400 focus:border-[1.5px] focus:border-teal-500 focus:px-[13.5px] focus:py-[11.5px] focus-visible:outline-none disabled:bg-grey-100 disabled:text-grey-400 aria-invalid:focus:border-red-500";
export const fieldBoxError = "border-[1.5px] border-red-500 px-[13.5px] py-[11.5px]";

type FieldWrapperProps = {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  htmlFor?: string;
  className?: string;
  children: ReactNode;
};

/** Label on top, value below. An error adds a red border and the reason under the field. */
export function FieldWrapper({ label, hint, error, htmlFor, className, children }: FieldWrapperProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label && (
        <label htmlFor={htmlFor} className="type-14-bold text-navy-900">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p role="alert" className="mt-2 type-13-semibold text-red-500">
          {error}
        </p>
      ) : hint ? (
        <p className="type-13 text-grey-600">{hint}</p>
      ) : null}
    </div>
  );
}

type InputProps = ComponentProps<"input"> & { label?: ReactNode; hint?: ReactNode; error?: ReactNode; wrapperClassName?: string };

export function Input({ label, hint, error, wrapperClassName, className, id, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldWrapper label={label} hint={hint} error={error} htmlFor={inputId} className={wrapperClassName}>
      <input id={inputId} aria-invalid={error ? true : undefined} className={cn(fieldBox, !!error && fieldBoxError, className)} {...props} />
    </FieldWrapper>
  );
}

type TextareaProps = ComponentProps<"textarea"> & { label?: ReactNode; hint?: ReactNode; error?: ReactNode; wrapperClassName?: string };

export function Textarea({ label, hint, error, wrapperClassName, className, id, ...props }: TextareaProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldWrapper label={label} hint={hint} error={error} htmlFor={inputId} className={wrapperClassName}>
      <textarea
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn(fieldBox, "type-15-paragraph resize-y", !!error && fieldBoxError, className)}
        {...props}
      />
    </FieldWrapper>
  );
}

type SelectProps = ComponentProps<"select"> & { label?: ReactNode; error?: ReactNode; wrapperClassName?: string };

export function Select({ label, error, wrapperClassName, className, id, children, ...props }: SelectProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldWrapper label={label} error={error} htmlFor={inputId} className={wrapperClassName}>
      <select
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn(
          fieldBox,
          "appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 viewBox=%220 0 16 16%22><path d=%22M4 6l4 4 4-4%22 stroke=%22%231E2B45%22 stroke-width=%221.5%22 fill=%22none%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/></svg>')] bg-[right_14px_center] bg-no-repeat pr-10",
          !!error && fieldBoxError,
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </FieldWrapper>
  );
}

/** Figma: Search field. Searches while the user types. */
export function SearchField({ className, ...props }: ComponentProps<"input">) {
  return (
    <div className={cn("relative w-full sm:w-[340px]", className)}>
      <input
        type="search"
        placeholder="Search"
        aria-label={props["aria-label"] ?? "Search"}
        className="h-11 w-full rounded-field border border-grey-200 bg-white pl-3.5 pr-10 type-15 text-navy-900 outline-none placeholder:text-grey-400 focus:border-teal-500 focus-visible:outline-none [&:not(:placeholder-shown)]:border-teal-500 [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
      <SearchIcon className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-teal-500" />
    </div>
  );
}
