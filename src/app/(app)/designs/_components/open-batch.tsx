"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeftIcon, CheckIcon, EditIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { DesignTile, EmptyState } from "@/components/ui/cards";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import type { Design, DesignBatch } from "@/lib/mock/designs";
import { EditableTitle } from "./editable-title";
import { Pagination } from "./pagination";

const PAGE_SIZE = 18;

/**
 * Header buttons: side by side on the right from 1280 px; below that they go under the title,
 * and on phones each wrapped button fills its line.
 */
export const HEADER_ACTIONS = "flex flex-wrap items-center gap-3 max-sm:[&>*]:grow sm:gap-4 xl:shrink-0";

/** Figma: Checkbox look (20 × 20, teal when on), without its own input: the whole tile is the control. */
function CheckMark({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-5 items-center justify-center rounded-[5px]",
        checked ? "bg-teal-500" : "border-[1.5px] border-grey-400 bg-white",
      )}
    >
      {checked && <CheckIcon size={13} className="text-white" />}
    </span>
  );
}

/**
 * Figma: My designs – open batch. One batch with all its designs.
 * Click a title (the batch name or a design title) to change it. Pick some designs to use them in a new batch,
 * download or delete them.
 */
export function OpenBatch({ batch: initialBatch, designs: initialDesigns }: { batch: DesignBatch; designs: Design[] }) {
  const toast = useToast();
  // TODO(api): load the batch and its designs (GET /design-batches/:id).
  const [batch, setBatch] = useState(initialBatch);
  const [designs, setDesigns] = useState(initialDesigns);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [page, setPage] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const pages = Math.max(1, Math.ceil(designs.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = designs.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const count = selected.size;
  const allSelected = designs.length > 0 && count === designs.length;

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const rename = (name: string) => {
    // TODO(api): PATCH /design-batches/:id { name }
    setBatch((b) => ({ ...b, name }));
    toast("Batch renamed");
  };

  const retitle = (id: string, title: string) => {
    // TODO(api): PATCH /designs/:id { title }. Product names are built from this title.
    setDesigns((all) => all.map((d) => (d.id === id ? { ...d, title } : d)));
    toast("Title saved");
  };

  const download = () => {
    // TODO(api): GET /designs/download?ids=… (a ZIP of the PNG files)
    toast(count === 1 ? "Download started" : `Downloading ${count} designs`);
  };

  const deleteSelected = () => {
    // TODO(api): DELETE /designs { ids }. Products already published to stores are not deleted.
    setDesigns((all) => all.filter((d) => !selected.has(d.id)));
    setBatch((b) => ({ ...b, count: b.count - count }));
    setSelected(new Set());
    setConfirmDelete(false);
    toast(count === 1 ? "Design deleted" : `${count} designs deleted`);
  };

  const ids = [...selected];
  const useHref = `/create/products?batch=${batch.id}${ids.length ? `&designs=${ids.join(",")}` : ""}`;
  const created = batch.source === "ai" ? `generated with AI on ${batch.createdAt}` : `uploaded on ${batch.createdAt}`;

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between xl:gap-6">
        <div className="flex min-w-0 flex-col gap-1">
          <Link href="/designs" className="flex w-fit items-center gap-1.5 type-14-bold text-teal-500 hover:text-teal-600">
            <ArrowLeftIcon size={16} />
            My designs
          </Link>
          <h1 className="flex items-center type-page text-navy-900">
            <EditableTitle value={batch.name} onSave={rename} label="Change the batch name" maxLength={60} className="flex items-center gap-2.5 hover:text-teal-600" inputClassName="-ml-[13.5px] w-[420px] max-w-[calc(100%+13.5px)] px-3 py-0 type-page">
              <EditIcon size={18} className="text-teal-500" />
            </EditableTitle>
          </h1>
          <p className="type-15 text-grey-600">
            {designs.length} designs, {created}
          </p>
        </div>
        <div className={HEADER_ACTIONS}>
          <Button variant="outline" href={`/create?mode=upload&batch=${batch.id}`}>
            Add designs
          </Button>
          <Button href={useHref} disabled={designs.length === 0}>
            Use in new batch
          </Button>
        </div>
      </div>

      {batch.source === "ai" && batch.prompt && (
        <div className="flex flex-col items-start gap-2 rounded-card bg-grey-100 px-5 py-4 md:flex-row md:items-center md:justify-between md:gap-6">
          <div className="flex flex-col gap-1">
            <p className="type-13-semibold text-grey-600">Description used for AI</p>
            <p className="type-15 text-navy-900">{batch.prompt}</p>
          </div>
          <Link href={`/create?mode=ai&prompt=${encodeURIComponent(batch.prompt)}`} className="flex min-h-10 shrink-0 items-center type-14-bold text-teal-500 hover:text-teal-600 md:min-h-0">
            Generate more like this
          </Link>
        </div>
      )}

      {designs.length === 0 ? (
        <EmptyState
          title="No designs in this batch"
          text="Add your own designs or generate new ones with AI."
          actions={
            <>
              <Button variant="outline" href={`/create?mode=upload&batch=${batch.id}`}>
                Upload designs
              </Button>
              <Button href="/create?mode=ai">Generate with AI</Button>
            </>
          }
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-6">
            <button
              type="button"
              onClick={() => setSelected(count > 0 ? new Set() : new Set(shown.map((d) => d.id)))}
              aria-label={count > 0 ? "Clear selection" : "Select designs on this page"}
              className="flex min-h-10 items-center gap-2.5 xl:min-h-0"
            >
              <CheckMark checked={count > 0} />
              <span className="type-15-semibold text-navy-900">{count} selected</span>
            </button>
            <div className="flex items-center gap-5 sm:gap-6">
              <button
                type="button"
                onClick={() => setSelected(allSelected ? new Set() : new Set(designs.map((d) => d.id)))}
                className="min-h-10 type-14-bold text-teal-500 hover:text-teal-600 xl:min-h-0"
              >
                {allSelected ? "Clear selection" : `Select all ${designs.length}`}
              </button>
              <button type="button" disabled={count === 0} onClick={download} className="min-h-10 type-14-bold text-teal-500 hover:text-teal-600 disabled:opacity-45 xl:min-h-0">
                Download
              </button>
              <button type="button" disabled={count === 0} onClick={() => setConfirmDelete(true)} className="min-h-10 type-14-bold text-red-500 hover:opacity-80 disabled:opacity-45 xl:min-h-0">
                Delete
              </button>
            </div>
          </div>

          <ul className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {shown.map((d) => {
              const on = selected.has(d.id);
              return (
                <li key={d.id} className="flex min-w-0 flex-col gap-2">
                  <button type="button" aria-pressed={on} aria-label={`Select ${d.title}`} onClick={() => toggle(d.id)} className="group relative block rounded-card">
                    <DesignTile src={d.src} className={cn("w-full transition-colors", on ? "border-2 border-teal-500" : "border-2 border-transparent group-hover:border-grey-200")} />
                    <span className="absolute left-2.5 top-2.5">
                      <CheckMark checked={on} />
                    </span>
                  </button>
                  <EditableTitle
                    value={d.title}
                    onSave={(t) => retitle(d.id, t)}
                    label="Change the design title"
                    maxLength={120}
                    className="truncate type-14-semibold text-navy-900 hover:text-teal-600"
                    inputClassName="-my-px px-1.5 py-0 type-14-semibold"
                  />
                </li>
              );
            })}
          </ul>

          <Pagination page={current} pageSize={PAGE_SIZE} total={designs.length} noun="designs" onChange={setPage} />
        </>
      )}

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={count === 1 ? "Delete 1 design?" : `Delete ${count} designs?`}
        actions={
          <>
            <Button variant="text" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={deleteSelected}>
              Delete
            </Button>
          </>
        }
      >
        <p className="type-15-paragraph text-navy-900">
          {count === 1 ? "1 design" : `${count} designs`} will be deleted from “{batch.name}”. Products already published to your stores will stay there.
        </p>
      </Modal>
    </div>
  );
}
