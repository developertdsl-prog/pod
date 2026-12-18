"use client";

import Link from "next/link";
import { Label } from "@/components/ui/badges";
import { DesignTile } from "@/components/ui/cards";
import { demoImages } from "@/lib/demo-images";
import { sourceLabel, type DesignBatch } from "@/lib/mock/designs";
import { MoreMenu } from "./more-menu";

/** Figma: Design batch card. Four design previews, the name with a "•••" menu, the source label and the number of designs. */
export function DesignBatchCard({ batch, onRename, onDelete }: { batch: DesignBatch; onRename: () => void; onDelete: () => void }) {
  const href = `/designs/${batch.id}`;
  return (
    <article className="flex flex-col gap-3.5 rounded-card border border-grey-200 bg-white p-3 transition-colors hover:border-teal-500">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="grid grid-cols-2 gap-2">
        {demoImages(batch.name, 4).map((src, i) => (
          <DesignTile key={i} src={src} className="w-full xl:h-[100px]" />
        ))}
      </Link>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Link href={href} className="truncate type-item text-navy-900 hover:text-teal-500">
            {batch.name}
          </Link>
          <MoreMenu
            label={`More actions for ${batch.name}`}
            items={[
              { label: "Rename", onSelect: onRename },
              { label: "Delete", onSelect: onDelete, danger: true },
            ]}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <Label tone={batch.source === "ai" ? "coral" : "teal"}>{sourceLabel(batch.source)}</Label>
          <span className="type-13-semibold text-grey-600">{batch.count} designs</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <Link href={`/create/products?batch=${batch.id}`} className="type-14-bold text-teal-500 hover:text-teal-600">
          Use in new batch
        </Link>
        <span className="type-13 text-grey-600">{batch.createdAt}</span>
      </div>
    </article>
  );
}
