import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { GeneratedBatches } from "./_components/generated-batches";

export const metadata: Metadata = { title: "Generated batches" };

/** Figma: Generated batches. Opens from the menu, the Dashboard and notifications. */
export default function GeneratedBatchesPage() {
  return (
    <Suspense fallback={<PageHeader title="Generated batches" subtitle="All your batches and how many products got to your stores" />}>
      <GeneratedBatches />
    </Suspense>
  );
}
