import { cn } from "@/lib/cn";

export type ProgressTone = "done" | "error" | "progress";

/** Green when everything got to the store, red (with a coral bar) when some products failed, teal while uploading. */
export function progressTone(uploaded: number, total: number, uploading?: boolean): ProgressTone {
  if (uploading) return "progress";
  return uploaded >= total ? "done" : "error";
}

const tones: Record<ProgressTone, { text: string; bar: string }> = {
  done: { text: "text-green-500", bar: "bg-green-500" },
  error: { text: "text-red-500", bar: "bg-coral-500" },
  progress: { text: "text-teal-500", bar: "bg-teal-500" },
};

/** A 6 px progress bar. A tiny piece is always shown so an upload that just started is visible. */
export function ProgressBar({ value, total, tone, className }: { value: number; total: number; tone: ProgressTone; className?: string }) {
  const pct = total > 0 ? Math.min(100, (value / total) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
      className={cn("h-1.5 overflow-hidden rounded-[3px] bg-grey-200", className)}
    >
      <div className={cn("h-full min-w-1 rounded-[3px]", tones[tone].bar)} style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Figma: Store cell in Generated batches. "276 / 288" with a bar under it. */
export function StoreProgress({ value, total, uploading, className }: { value: number; total: number; uploading?: boolean; className?: string }) {
  const tone = progressTone(value, total, uploading);
  return (
    <div className={cn("flex w-[110px] flex-col gap-1.5", className)}>
      <span className={cn("type-14-bold", tones[tone].text)}>
        {value} / {total}
      </span>
      <ProgressBar value={value} total={total} tone={tone} />
    </div>
  );
}

export function toneText(tone: ProgressTone) {
  return tones[tone].text;
}
