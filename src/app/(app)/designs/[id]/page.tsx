import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { designBatches, getDesignBatch, getDesigns } from "@/lib/mock/designs";
import { OpenBatch } from "../_components/open-batch";

export function generateStaticParams() {
  return designBatches.map((b) => ({ id: b.id }));
}

export async function generateMetadata({ params }: PageProps<"/designs/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getDesignBatch(id)?.name ?? "My designs" };
}

/** Figma: My designs – open batch. Opens from a design batch card in My designs. */
export default async function DesignBatchPage({ params }: PageProps<"/designs/[id]">) {
  const { id } = await params;
  // TODO(api): GET /design-batches/:id
  const batch = getDesignBatch(id);
  if (!batch) notFound();
  return <OpenBatch key={batch.id} batch={batch} designs={getDesigns(batch)} />;
}
