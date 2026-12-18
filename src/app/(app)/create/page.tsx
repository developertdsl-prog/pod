import type { Metadata } from "next";
import { Suspense } from "react";
import { DesignsStep, DesignsStepFromUrl } from "./_components/designs-step";

export const metadata: Metadata = { title: "Create batch" };

/**
 * Figma: Create batch 1 – Upload my own / Generate with AI / Our design batches.
 * `?mode=upload|ai|batches` picks the option; `?state=…` shows the states listed in designs-step.tsx.
 */
export default function CreateBatchPage() {
  return (
    <Suspense fallback={<DesignsStep />}>
      <DesignsStepFromUrl />
    </Suspense>
  );
}
