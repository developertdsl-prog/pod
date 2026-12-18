"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { AiIcon, BatchesIcon, UploadIcon } from "@/components/icons";
import { OptionCard } from "@/components/ui/cards";
import { readyBatches } from "@/lib/mock/create";
import { AiPanel } from "./ai-panel";
import { BatchesPanel } from "./batches-panel";
import { SOURCES, useCreateBatch, type Scenario, type Source } from "./create-batch-context";
import { StepActions, StepShell, useScenario } from "./step-shell";
import { UploadPanel } from "./upload-panel";

const OPTIONS: Array<{ value: Source; label: string; icon: ReactNode }> = [
  { value: "upload", label: "Upload my own", icon: <UploadIcon /> },
  { value: "ai", label: "Generate with AI", icon: <AiIcon /> },
  { value: "batches", label: "Our design batches", icon: <BatchesIcon /> },
];

/** Which option card a `?state=` belongs to. */
const SCENARIO_SOURCE: Partial<Record<Scenario, Source>> = {
  uploading: "upload",
  "uploaded-with-errors": "upload",
  "first-time": "ai",
  generated: "ai",
  "copy-from-a-link": "ai",
  generating: "ai",
  "not-enough-tokens": "ai",
  "generation-failed": "ai",
  "batch-picked": "batches",
};

/** Reads `?mode=upload|ai|batches` and `?state=…`. Must be rendered inside <Suspense>. */
export function DesignsStepFromUrl() {
  const params = useSearchParams();
  const mode = params.get("mode");
  const state = params.get("state");
  const scenario = state && state in SCENARIO_SOURCE ? (state as Scenario) : undefined;
  const source = SOURCES.includes(mode as Source) ? (mode as Source) : scenario ? SCENARIO_SOURCE[scenario] : undefined;
  return <DesignsStep mode={source} scenario={scenario} />;
}

/** Figma: Create batch 1 – Upload my own / Generate with AI / Our design batches. */
export function DesignsStep({ mode, scenario }: { mode?: Source; scenario?: Scenario }) {
  const batch = useCreateBatch();
  const { setSource, uploads, ai, pickedBatchId } = batch;
  const source = mode ?? batch.source;

  // Keep the context in step with ?mode= so Back from step 2 returns to the same option.
  useEffect(() => {
    if (mode) setSource(mode);
  }, [mode, setSource]);
  useScenario(scenario);

  const choose = (value: Source) => {
    setSource(value);
    // Keep the choice in the address (native history updates useSearchParams without a navigation).
    window.history.replaceState(null, "", `/create?mode=${value}`);
  };

  const uploadsDone = uploads.filter((u) => u.status === "done").length;
  const canContinue =
    source === "upload"
      ? uploadsDone > 0 && !uploads.some((u) => u.status === "uploading")
      : source === "ai"
        ? ai.status === "done" && ai.designs.length > ai.deselected.length
        : !!readyBatches.find((b) => b.id === pickedBatchId);

  return (
    <StepShell
      step={1}
      icon={<BatchesIcon size={30} />}
      title="1. Choose your designs"
      subtitle="Upload your own files, generate them with AI or pick one of our ready-made batches"
    >
      <div role="group" aria-label="Where the designs come from" className="grid grid-cols-3 items-stretch gap-2.5 sm:items-start sm:gap-4 lg:gap-6">
        {OPTIONS.map((o) => (
          <OptionCard
            key={o.value}
            icon={o.icon}
            label={o.label}
            selected={source === o.value}
            onClick={() => choose(o.value)}
            className="max-sm:gap-2! max-sm:px-1.5! max-sm:pb-4! max-sm:pt-5! max-sm:[&>span]:text-[14px] max-sm:[&>span]:leading-[19px]"
          />
        ))}
      </div>

      {source === "upload" && <UploadPanel />}
      {source === "ai" && <AiPanel openLinkModal={scenario === "copy-from-a-link"} />}
      {source === "batches" && <BatchesPanel />}

      <StepActions next={{ label: "Next: products", href: "/create/products", disabled: !canContinue }} />
    </StepShell>
  );
}
