import type { Metadata } from "next";
import { Suspense } from "react";
import { PublishStep, PublishStepFromUrl } from "../_components/publish-step";

export const metadata: Metadata = { title: "Create batch – Preview & publish" };

/**
 * Figma: Create batch 3 – Preview & publish. Works when opened directly (mock designs are used).
 * `?state=default-description|no-store|publishing|done` shows those states.
 */
export default function CreateBatchPublishPage() {
  return (
    <Suspense fallback={<PublishStep />}>
      <PublishStepFromUrl />
    </Suspense>
  );
}
