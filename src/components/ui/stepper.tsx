import Link from "next/link";
import { CheckIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

export type StepState = "done" | "active" | "upcoming";

/** Figma: Step. The three steps of Create batch: active, upcoming, done. */
export function Step({ number, label, state, href }: { number: number; label: string; state: StepState; href?: string }) {
  const body = (
    <>
      <span
        className={cn(
          "flex size-[30px] shrink-0 items-center justify-center rounded-full text-[14px] font-extrabold leading-[19px]",
          state === "done" && "bg-teal-500 text-white",
          state === "active" && "bg-coral-500 text-white",
          state === "upcoming" && "border-[1.5px] border-grey-200 bg-white text-grey-600",
        )}
      >
        {state === "done" ? <CheckIcon size={14} /> : number}
      </span>
      <span
        className={cn(
          "text-[16px] leading-[22px]",
          state !== "active" && "hidden sm:inline",
          state === "done" && "font-semibold text-teal-500",
          state === "active" && "font-bold text-navy-900",
          state === "upcoming" && "font-semibold text-grey-600",
        )}
      >
        {label}
      </span>
    </>
  );
  const cls = "flex items-center gap-3 px-1 pb-4 pt-3.5 sm:flex-1";
  if (href && state === "done")
    return (
      <Link href={href} className={cn(cls, "hover:opacity-80")}>
        {body}
      </Link>
    );
  return (
    <div className={cls} aria-current={state === "active" ? "step" : undefined}>
      {body}
    </div>
  );
}

const STEPS = [
  { label: "Designs", href: "/create" },
  { label: "Products", href: "/create/products" },
  { label: "Preview & publish", href: "/create/publish" },
];

/** The Create batch stepper. `current` is 1, 2 or 3; pass 4 to show all steps as done. */
export function CreateBatchStepper({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <nav aria-label="Create batch steps" className="flex gap-3 sm:gap-4">
      {STEPS.map((s, i) => {
        const n = i + 1;
        const state: StepState = n < current ? "done" : n === current ? "active" : "upcoming";
        return <Step key={s.label} number={n} label={s.label} state={state} href={s.href} />;
      })}
    </nav>
  );
}
