"use client";

import { BatchCard } from "@/components/ui/cards";
import { demoImage } from "@/lib/demo-images";
import { readyBatches } from "@/lib/mock/create";
import { useCreateBatch } from "./create-batch-context";

/** Figma: Create batch 1 – Our design batches (+ batch picked). */
export function BatchesPanel() {
  const { pickedBatchId, setPickedBatchId } = useCreateBatch();
  // TODO(api): GET /design-batches — the ready-made batches with their first four pictures.
  return (
    <section aria-label="Our design batches" className="rounded-card bg-grey-100 p-3 sm:p-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
        {readyBatches.map((b) => (
          <BatchCard
            key={b.id}
            name={b.name}
            count={b.count}
            images={b.titles.slice(0, 4).map(demoImage)}
            selected={pickedBatchId === b.id}
            onClick={() => setPickedBatchId(pickedBatchId === b.id ? null : b.id)}
          />
        ))}
      </div>
    </section>
  );
}
