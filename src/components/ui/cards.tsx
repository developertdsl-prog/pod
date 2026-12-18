import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { AiIcon, CheckIcon, ImageIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/** Figma: Stat card. A number with a title. The note can be hidden or be a link. */
export function StatCard({
  title,
  value,
  valueClassName = "text-navy-900",
  note,
  noteHref,
  className,
}: {
  title: ReactNode;
  value: ReactNode;
  valueClassName?: string;
  note?: ReactNode;
  noteHref?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5 rounded-card bg-grey-100 px-6 py-[22px]", className)}>
      <p className="type-15-semibold text-grey-600">{title}</p>
      <p className={cn("type-number-big", valueClassName)}>{value}</p>
      {note &&
        (noteHref ? (
          <Link href={noteHref} className="type-14 text-teal-500 hover:text-teal-600">
            {note}
          </Link>
        ) : (
          <p className="type-14 text-grey-600">{note}</p>
        ))}
    </div>
  );
}

/**
 * Figma: Design tile. A place for one design picture, 1:1.
 * The grey icon is shown when there is no picture.
 */
export function DesignTile({ src, alt = "", size, iconSize = 28, className, children }: { src?: string; alt?: string; size?: number; iconSize?: number; className?: string; children?: ReactNode }) {
  return (
    <div
      className={cn("relative flex aspect-square shrink-0 items-center justify-center overflow-hidden rounded-card bg-grey-100", className)}
      style={size ? { width: size, height: size } : undefined}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- user designs come from any origin
        <img src={src} alt={alt} className="size-full object-cover" />
      ) : (
        <ImageIcon size={iconSize} className="text-grey-400" />
      )}
      {children}
    </div>
  );
}

/** Figma: Option card. The three ways to add designs in step 1. */
export function OptionCard({ icon, label, selected, className, ...props }: ComponentProps<"button"> & { icon: ReactNode; label: ReactNode; selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "relative flex flex-col items-center gap-3.5 rounded-card bg-white px-5 pb-7 pt-[30px] transition-shadow",
        selected ? "border-2 border-teal-500 shadow-selected" : "border border-grey-200 hover:border-teal-500",
        className,
      )}
      {...props}
    >
      {icon}
      <span className={cn("type-item", selected ? "text-teal-500" : "font-semibold text-navy-900")}>{label}</span>
      {selected && (
        <span className="absolute right-3 top-3 flex size-6 items-center justify-center rounded-full bg-teal-500">
          <CheckIcon size={14} className="text-white" />
        </span>
      )}
    </button>
  );
}

/** Figma: Batch card. A ready-made batch in Our design batches. */
export function BatchCard({ name, count, images = [], selected, className, ...props }: ComponentProps<"button"> & { name: string; count: number; images?: string[]; selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "relative flex flex-col gap-3.5 rounded-card bg-white p-3 text-left transition-shadow",
        selected ? "border-2 border-teal-500 p-[11px] shadow-selected" : "border border-grey-200 hover:border-teal-500",
        className,
      )}
      {...props}
    >
      <div className="grid grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex aspect-square items-center justify-center overflow-hidden rounded-field bg-grey-100">
            {images[i] ? (
              // eslint-disable-next-line @next/next/no-img-element -- design pictures come from any origin
              <img src={images[i]} alt="" className="size-full object-cover" />
            ) : (
              <ImageIcon className="text-grey-400" />
            )}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2 px-1 pb-1">
        <span className="truncate type-15-bold text-navy-900">{name}</span>
        <span className="shrink-0 rounded-full bg-teal-50 px-2.5 py-1 type-12-bold text-teal-500">{count} designs</span>
      </div>
      {selected && (
        <span className="absolute right-3 top-3 flex size-6 items-center justify-center rounded-full bg-teal-500">
          <CheckIcon size={14} className="text-white" />
        </span>
      )}
    </button>
  );
}

/** Figma: Phone case mockup. A phone case with a design on it; the gradient shows when there is no picture. */
export function PhoneCase({ src, scale = 1, className }: { src?: string; scale?: number; className?: string }) {
  return (
    <div className={cn("relative shrink-0", className)} style={{ width: 120 * scale, height: 200 * scale }}>
      <div className="absolute inset-0 origin-top-left" style={{ transform: `scale(${scale})`, width: 120, height: 200 }}>
        <div className="absolute left-1 top-1 h-[192px] w-[112px] rounded-[22px] border-[1.5px] border-grey-200 bg-white shadow-phone" />
        <div className="absolute left-4 top-9 h-[150px] w-[88px] overflow-hidden rounded-[10px] bg-linear-to-b from-[#ff9e7a] to-teal-500">
          {/* eslint-disable-next-line @next/next/no-img-element -- user designs come from any origin */}
          {src && <img src={src} alt="" className="size-full object-cover" />}
        </div>
        <div className="absolute left-3.5 top-3 size-9 rounded-[10px] bg-navy-900">
          <span className="absolute left-1.5 top-1.5 size-[9px] rounded-full bg-[#4d5c78]" />
          <span className="absolute left-[18px] top-1.5 size-[9px] rounded-full bg-[#4d5c78]" />
          <span className="absolute left-1.5 top-[18px] size-[9px] rounded-full bg-[#4d5c78]" />
        </div>
      </div>
    </div>
  );
}

/** Figma: Empty state. When there is nothing to show yet. The icon, texts and buttons can be changed. */
export function EmptyState({
  icon = <AiIcon size={38} />,
  title,
  text,
  actions,
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-4 rounded-popup bg-grey-100 px-5 py-12 text-center sm:px-10 sm:py-20", className)}>
      <div className="flex size-20 items-center justify-center rounded-full bg-teal-50">{icon}</div>
      <h2 className="type-empty text-navy-900">{title}</h2>
      {text && <p className="max-w-[440px] type-15 text-grey-600">{text}</p>}
      {actions && <div className="flex flex-wrap items-center justify-center gap-4">{actions}</div>}
    </div>
  );
}

/** A bordered block with a title row, as in "Recent orders" on the Dashboard. */
export function Panel({
  title,
  action,
  className,
  children,
}: {
  title?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("rounded-card border border-grey-200 bg-white p-4 sm:p-6", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between pb-3">
          {title && <h2 className="type-card text-navy-900">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Teal text link in bold, such as "See all". */
export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={cn("type-14-bold text-teal-500 hover:text-teal-600", className)} {...props} />;
}
