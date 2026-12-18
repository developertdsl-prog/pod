"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/cards";
import { ChipGroup } from "@/components/ui/controls";
import { Input, SearchField } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { designBatches, type DesignBatch, type DesignSource } from "@/lib/mock/designs";
import { DesignBatchCard } from "./batch-card";
import { NothingFound } from "./nothing-found";
import { Pagination } from "./pagination";
import { useFocusField } from "./use-focus-field";

const PAGE_SIZE = 8;

type Filter = "all" | DesignSource;

const filters: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "All" },
  { value: "ai", label: "Generated with AI" },
  { value: "upload", label: "Uploaded" },
];

/**
 * Filter chips on phones and small tablets: one row that scrolls sideways, running to the screen edges
 * (the negative margins match the page padding). From 768 px they wrap as in Figma.
 */
export const CHIP_SCROLL_ROW =
  "max-md:-mx-4 max-md:flex-nowrap max-md:overflow-x-auto max-md:px-4 max-md:[scrollbar-width:none] max-md:[&>*]:shrink-0 sm:max-md:-mx-6 sm:max-md:px-6";

export const UPLOAD_HREF = "/create?mode=upload";
export const GENERATE_HREF = "/create?mode=ai";

/** The two ways to add designs, used in the page header and in the empty state. */
export function AddDesignsActions() {
  return (
    <>
      <Button variant="outline" href={UPLOAD_HREF}>
        Upload designs
      </Button>
      <Button href={GENERATE_HREF}>Generate with AI</Button>
    </>
  );
}

/**
 * Figma: My designs. All design batches, uploaded or generated with AI.
 * States: list, empty (`?state=empty` or after deleting everything), nothing found (search), rename and delete pop-ups.
 */
export function MyDesigns() {
  const params = useSearchParams();
  const toast = useToast();

  // TODO(api): load the user's design batches (GET /design-batches).
  const [batches, setBatches] = useState<DesignBatch[]>(() => (params.get("state") === "empty" ? [] : designBatches));
  const [query, setQuery] = useState(() => params.get("q") ?? "");
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);

  const [renaming, setRenaming] = useState<DesignBatch | null>(null);
  const [newName, setNewName] = useState("");
  const [deleting, setDeleting] = useState<DesignBatch | null>(null);
  const focusName = useFocusField<HTMLInputElement>();

  const q = query.trim().toLowerCase();
  const visible = batches.filter((b) => (filter === "all" || b.source === filter) && (!q || b.name.toLowerCase().includes(q)));
  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const openRename = (b: DesignBatch) => {
    setNewName(b.name);
    setRenaming(b);
  };

  const saveRename = (e: FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (!renaming || !name) return;
    // TODO(api): PATCH /design-batches/:id { name }
    setBatches((all) => all.map((b) => (b.id === renaming.id ? { ...b, name } : b)));
    setRenaming(null);
    toast("Batch renamed");
  };

  const confirmDelete = () => {
    if (!deleting) return;
    // TODO(api): DELETE /design-batches/:id. Products already published to stores are not deleted.
    setBatches((all) => all.filter((b) => b.id !== deleting.id));
    setDeleting(null);
    toast("Batch deleted");
  };

  if (batches.length === 0) {
    return (
      <div className="flex flex-col gap-7">
        <PageHeader title="My designs" subtitle="All designs you uploaded or generated with AI" />
        <EmptyState
          title="No designs yet"
          text="Upload your own designs or generate them with AI. They will be saved here."
          actions={<AddDesignsActions />}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-7">
      <PageHeader title="My designs" subtitle="All designs you uploaded or generated with AI" actions={<AddDesignsActions />} />

      <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:justify-between">
        <SearchField
          placeholder="Search designs"
          aria-label="Search designs"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
        />
        <ChipGroup
          label="Show"
          options={filters}
          value={filter}
          onChange={(v) => {
            setFilter(v);
            setPage(1);
          }}
          className={CHIP_SCROLL_ROW}
        />
      </div>

      {visible.length === 0 ? (
        q ? (
          <NothingFound query={query.trim()} what="designs" onClear={() => setQuery("")} />
        ) : (
          <EmptyState
            title="Nothing here yet"
            text={filter === "ai" ? "You have no designs generated with AI." : "You have no uploaded designs."}
            actions={
              <Button variant="outline" onClick={() => setFilter("all")}>
                Show all designs
              </Button>
            }
          />
        )
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6 xl:grid-cols-4">
            {shown.map((b) => (
              <DesignBatchCard key={b.id} batch={b} onRename={() => openRename(b)} onDelete={() => setDeleting(b)} />
            ))}
          </div>
          <Pagination page={current} pageSize={PAGE_SIZE} total={visible.length} noun="design batches" onChange={setPage} />
        </>
      )}

      <Modal open={!!renaming} onClose={() => setRenaming(null)} title="Rename batch">
        <form id="rename-batch" onSubmit={saveRename} className="flex flex-col gap-5">
          <Input ref={focusName} label="Batch name" value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={60} />
          <div className="flex items-center justify-end gap-4">
            <Button variant="text" onClick={() => setRenaming(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!newName.trim()}>
              Save
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={`Delete “${deleting?.name ?? ""}”?`}
        actions={
          <>
            <Button variant="text" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Delete
            </Button>
          </>
        }
      >
        <p className="type-15-paragraph text-navy-900">
          {deleting?.count} designs will be deleted. Products already published to your stores will stay there.
        </p>
      </Modal>
    </div>
  );
}
