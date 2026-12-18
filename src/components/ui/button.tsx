import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Figma: Button/Primary, Button/Outline, Button/Danger, plus plain text buttons.
 * - primary: the main action, one per block (coral, capitals, shadow)
 * - outline: the second action next to the main one
 * - danger: only in pop-ups that confirm Delete or Disconnect
 * - text: teal text links such as "Cancel" and "See all"
 */
export type ButtonVariant = "primary" | "outline" | "danger" | "text";

const base =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-colors disabled:cursor-not-allowed aria-disabled:pointer-events-none";

const variants: Record<ButtonVariant, string> = {
  primary:
    "h-[49px] gap-2.5 rounded-full bg-coral-500 px-8 text-white shadow-button type-button hover:bg-coral-600 disabled:bg-coral-500/40 disabled:shadow-none aria-disabled:bg-coral-500/40 aria-disabled:shadow-none",
  danger:
    "h-[49px] gap-2.5 rounded-full bg-red-500 px-8 text-white type-button hover:bg-red-500/90 disabled:opacity-40 aria-disabled:opacity-40",
  outline:
    "h-[51px] gap-2 rounded-full border-[1.5px] border-teal-500 bg-white px-7 text-teal-500 type-15-bold hover:bg-teal-50 disabled:border-teal-500/40 disabled:text-teal-500/45 disabled:hover:bg-white aria-disabled:border-teal-500/40 aria-disabled:text-teal-500/45",
  text: "gap-1.5 text-teal-500 type-15-bold hover:text-teal-600 disabled:opacity-45 aria-disabled:opacity-45",
};

type CommonProps = {
  variant?: ButtonVariant;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  className?: string;
  children: ReactNode;
};

type ButtonAsButton = CommonProps & ComponentProps<"button"> & { href?: undefined };
type ButtonAsLink = CommonProps & Omit<ComponentProps<typeof Link>, "className" | "children"> & { href: string; disabled?: boolean };

export function Button(props: ButtonAsButton | ButtonAsLink) {
  const { variant = "primary", iconLeft, iconRight, className, children, ...rest } = props;
  const classes = cn(base, variants[variant], className);
  const content = (
    <>
      {iconLeft}
      {children}
      {iconRight}
    </>
  );
  if (rest.href !== undefined) {
    const { disabled, ...linkProps } = rest as ButtonAsLink;
    return (
      <Link {...linkProps} className={classes} aria-disabled={disabled || undefined} tabIndex={disabled ? -1 : undefined}>
        {content}
      </Link>
    );
  }
  const buttonProps = rest as ComponentProps<"button">;
  return (
    <button type="button" {...buttonProps} className={classes}>
      {content}
    </button>
  );
}
