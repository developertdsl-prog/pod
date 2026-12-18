"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, ImageIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { CreateBatchStepper } from "@/components/ui/stepper";
import { cn } from "@/lib/cn";
import { useCreateBatch, type Scenario } from "./create-batch-context";

/** Stepper, centered heading and the page body of one Create batch step. */
export function StepShell({ step, icon, title, subtitle, children }: { step: 1 | 2 | 3; icon: ReactNode; title: string; subtitle: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <CreateBatchStepper current={step} />
      <div className="flex flex-col items-center gap-1.5 text-center">
        <div className="flex items-center gap-3">
          <span className="flex shrink-0">{icon}</span>
          <h1 className="type-page text-navy-900 max-sm:text-[22px] max-sm:leading-[30px]">{title}</h1>
        </div>
        <p className="type-15 text-grey-600">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

/** Figma: Actions. Back on the left, the main button on the right, a grey line on top. On phones both are full width, the main button on top. */
export function StepActions({ backHref, next }: { backHref?: string; next?: { label: string; href: string; disabled?: boolean } }) {
  const full = "max-sm:w-full";
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-grey-200 py-6 sm:flex-row sm:items-center sm:justify-between">
      {backHref ? (
        <Button variant="outline" href={backHref} iconLeft={<ArrowLeftIcon />} className={full}>
          Back
        </Button>
      ) : (
        <Button variant="outline" disabled iconLeft={<ArrowLeftIcon />} className="max-sm:hidden">
          Back
        </Button>
      )}
      {next &&
        (next.disabled ? (
          <Button disabled iconRight={<ArrowRightIcon />} className={full}>
            {next.label}
          </Button>
        ) : (
          <Button href={next.href} iconRight={<ArrowRightIcon />} className={full}>
            {next.label}
          </Button>
        ))}
    </div>
  );
}

/** A design picture (or the grey placeholder) that fills its box. Figma: Design tile. */
export function Tile({ src, alt = "", className, children }: { src?: string; alt?: string; className?: string; children?: ReactNode }) {
  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden rounded-card bg-grey-100", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- user designs are local object URLs or come from any origin
        <img src={src} alt={alt} className="absolute inset-0 size-full object-cover" />
      ) : (
        <ImageIcon size={28} className="text-grey-400" role={alt ? "img" : undefined} aria-label={alt || undefined} />
      )}
      {children}
    </div>
  );
}

/** Thin progress bar (Figma: Progress, 8 px, teal on grey). */
export function ProgressBar({ value, max, label }: { value: number; max: number; label?: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="h-2 w-full overflow-hidden rounded-[4px] bg-grey-200">
      <div className="h-full rounded-[4px] bg-teal-500 transition-[width] duration-300" style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Applies a `?state=` scenario once (it only changes the mock state). */
export function useScenario(scenario: Scenario | undefined) {
  const { applyScenario } = useCreateBatch();
  const applied = useRef<string | null>(null);
  useEffect(() => {
    if (!scenario || applied.current === scenario) return;
    applied.current = scenario;
    applyScenario(scenario);
  }, [scenario, applyScenario]);
}

/** The look of the Figma checkbox (20 × 20) for places where the whole card is the button. */
export function CheckMark({ checked, className }: { checked: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-5 items-center justify-center rounded-[5px]",
        checked ? "bg-teal-500 text-white" : "border-[1.5px] border-grey-400 bg-white",
        className,
      )}
    >
      {checked && <CheckIcon size={13} />}
    </span>
  );
}
