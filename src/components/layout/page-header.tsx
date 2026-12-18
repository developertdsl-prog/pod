import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Figma: Page header. Title (Title/Page 26) with a grey line under it and optional actions on the right. */
export function PageHeader({ title, subtitle, actions, className }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6", className)}>
      <div className="flex flex-col gap-1">
        <h1 className="type-page text-navy-900">{title}</h1>
        {subtitle && <p className="type-15 text-grey-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3 sm:gap-4">{actions}</div>}
    </div>
  );
}
