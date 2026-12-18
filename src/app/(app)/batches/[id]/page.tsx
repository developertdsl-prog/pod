import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { generatedBatches } from "@/lib/data";
import { getGeneratedBatch } from "@/lib/mock/batches";
import { BatchDetails } from "../_components/batch-details";

export function generateStaticParams() {
  return generatedBatches.map((b) => ({ id: b.id }));
}

export async function generateMetadata({ params }: PageProps<"/batches/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getGeneratedBatch(id)?.name ?? "Batch details" };
}

/** Figma: Batch details. Opens from a row in Generated batches, the Dashboard and notifications. */
export default async function BatchDetailsPage({ params }: PageProps<"/batches/[id]">) {
  const { id } = await params;
  // TODO(api): GET /batches/:id
  const batch = getGeneratedBatch(id);
  if (!batch) notFound();
  return (
    <Suspense fallback={<h1 className="type-page text-navy-900">{batch.name}</h1>}>
      <BatchDetails key={batch.id} batch={batch} />
    </Suspense>
  );
}
