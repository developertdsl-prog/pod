"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useRef, useState, type Ref } from "react";
import { ChevronDarkIcon, EditIcon, RetryIcon, SearchIcon, StoreIcon } from "@/components/icons";
import { Label } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/controls";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/data";
import { EBAY_MAX_NAME, productName } from "@/lib/mock/create";
import { longestName, tooLongCount, useCreateBatch, type Design, type Scenario } from "./create-batch-context";
import { ConnectStoreModal, DescriptionModal, PublishModal } from "./publish-modals";
import { StepActions, StepShell, Tile, useScenario } from "./step-shell";

const PER_PAGE = [12, 25, 50];
const STEP3_SCENARIOS: Scenario[] = ["default-description", "no-store", "publishing", "done"];

/** Reads `?state=default-description|no-store|publishing|done`. Must be rendered inside <Suspense>. */
export function PublishStepFromUrl() {
  const state = useSearchParams().get("state") as Scenario | null;
  return <PublishStep scenario={state && STEP3_SCENARIOS.includes(state) ? state : undefined} />;
}

/** Figma: Create batch 3 – Preview & publish (+ default description, no store, publishing, done). */
export function PublishStep({ scenario }: { scenario?: Scenario }) {
  useScenario(scenario);
  const batch = useCreateBatch();
  const { designs, models, caseType, productCount, setTitle, customDescriptions, setDescriptionModal, selectedStores, publish } = batch;

  const [query, setQuery] = useState("");
  const [perPage, setPerPage] = useState(PER_PAGE[0]);
  const [page, setPage] = useState(1);
  const [connectOpen, setConnectOpen] = useState(false);
  const failedRef = useRef<HTMLDivElement>(null);

  const ebaySelected = selectedStores.some((s) => s.channel === "eBay");
  const firstModel = models[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? designs.filter((d) => d.title.toLowerCase().includes(q)) : designs;
  }, [designs, query]);
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * perPage, current * perPage);
  const from = filtered.length ? (current - 1) * perPage + 1 : 0;
  const to = Math.min(filtered.length, current * perPage);

  const tooLong = ebaySelected ? designs.filter((d) => tooLongCount(d.title, models, caseType) > 0) : [];

  const showFailures = () => failedRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <StepShell step={3} icon={<StoreIcon size={30} />} title="3. Preview & publish" subtitle="Give each design a title. Product names and descriptions are filled in for you">
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <section className="flex w-full min-w-0 flex-col rounded-card border border-grey-200 bg-white p-4 sm:p-6 xl:w-[708px]" aria-label="Designs">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pb-3 sm:pb-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="type-card text-navy-900">
                {formatNumber(designs.length)} {designs.length === 1 ? "design" : "designs"}
              </h2>
              <Label tone="teal">{formatNumber(productCount)} products</Label>
            </div>
            <button
              type="button"
              onClick={() => setDescriptionModal({ open: true, designId: null })}
              className="flex items-center gap-1.5 py-2.5 type-14-bold text-teal-500 hover:text-teal-600 sm:py-0"
            >
              <EditIcon />
              Edit default description
            </button>
          </div>

          <FailedProducts ref={failedRef} />

          <div className="flex flex-wrap items-center gap-3 pb-2 pt-4">
            <div className="relative w-full sm:w-[280px]">
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search titles"
                aria-label="Search titles"
                className={cn(
                  "h-11 w-full rounded-field border bg-white pl-3.5 pr-10 type-15 text-navy-900 outline-none placeholder:text-grey-400 focus:border-teal-500 focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden",
                  query ? "border-teal-500" : "border-grey-200",
                )}
              />
              <SearchIcon className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-teal-500" />
            </div>
            <label htmlFor="per-page" className="type-13 text-grey-600">
              Show
            </label>
            <div className="relative">
              <select
                id="per-page"
                value={perPage}
                onChange={(e) => {
                  setPerPage(Number(e.target.value));
                  setPage(1);
                }}
                className="h-[35px] appearance-none rounded-field border border-grey-200 bg-white py-[7px] pl-2.5 pr-8 type-14-bold text-navy-900 outline-none focus:border-teal-500"
              >
                {PER_PAGE.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <ChevronDarkIcon className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-navy-900" />
            </div>
            <span className="type-13 text-grey-600">per page</span>
          </div>

          <table className="block w-full border-separate border-spacing-0 md:table">
            <thead className="hidden md:table-header-group">
              <tr className="text-left type-12-bold text-grey-600">
                <th className="w-[62px] py-2 font-bold">Design</th>
                <th className="w-[262px] py-2 font-bold">Title</th>
                <th className="w-[244px] py-2 font-bold">Product name</th>
                <th className="py-2 font-bold">Description</th>
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {rows.map((d) => (
                <DesignRow
                  key={d.id}
                  design={d}
                  firstName={firstModel ? productName(d.title, firstModel, caseType) : "Choose phone models in step 2"}
                  more={models.length - 1}
                  tooLong={ebaySelected ? longestName(d.title, models, caseType) : null}
                  custom={customDescriptions[d.id] !== undefined}
                  onTitle={(t) => setTitle(d.id, t)}
                  onEdit={() => setDescriptionModal({ open: true, designId: d.id })}
                />
              ))}
              {rows.length === 0 && (
                <tr className="block md:table-row">
                  <td colSpan={4} className="block py-10 text-center type-15 text-grey-600 md:table-cell">
                    No titles match “{query}”.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <p className="type-13 text-grey-600">
              Showing {from}–{to} of {formatNumber(filtered.length)} designs
            </p>
            {pages > 1 && (
              <nav aria-label="Pages" className="flex flex-wrap gap-2">
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    aria-current={n === current ? "page" : undefined}
                    className={cn(
                      "flex size-10 items-center justify-center rounded-full type-13-bold sm:size-8",
                      n === current ? "bg-coral-500 text-white" : "bg-grey-100 text-navy-900 hover:bg-grey-200",
                    )}
                  >
                    {n}
                  </button>
                ))}
              </nav>
            )}
          </div>
        </section>

        <div className="grid gap-6 md:grid-cols-2 md:items-start xl:flex xl:items-stretch xl:w-[340px] xl:shrink-0 xl:flex-col">
          <PublishTo onConnect={() => setConnectOpen(true)} />
          <Summary tooLong={tooLong} onShowFailures={showFailures} />
        </div>
      </div>

      <StepActions backHref="/create/products" />

      <DescriptionModal />
      <ConnectStoreModal open={connectOpen} onClose={() => setConnectOpen(false)} />
      <PublishModal onFix={showFailures} />
      {publish.status === "idle" ? null : <span className="sr-only" aria-live="polite">{publish.status === "publishing" ? "Publishing" : "Publishing finished"}</span>}
    </StepShell>
  );
}

function DesignRow({
  design,
  firstName,
  more,
  tooLong,
  custom,
  onTitle,
  onEdit,
}: {
  design: Design;
  firstName: string;
  more: number;
  /** The longest product name when an eBay store is picked. */
  tooLong: string | null;
  custom: boolean;
  onTitle: (title: string) => void;
  onEdit: () => void;
}) {
  const over = tooLong && tooLong.length > EBAY_MAX_NAME ? tooLong.length : 0;
  const errorId = `${design.id}-too-long`;
  return (
    <tr className="grid grid-cols-[48px_minmax(0,1fr)] gap-x-3 gap-y-1.5 border-t border-grey-200 py-3 align-middle first:border-t-0 md:table-row md:border-t-0 md:py-0">
      <td className="row-span-3 block md:table-cell md:py-2 md:pr-3.5">
        <Tile src={design.src} alt="" className="size-12" />
      </td>
      <td className="block md:table-cell md:py-2 md:pr-3.5">
        <input
          value={design.title}
          onChange={(e) => onTitle(e.target.value)}
          aria-label="Design title"
          aria-invalid={over ? true : undefined}
          aria-describedby={over ? errorId : undefined}
          className={cn(
            "h-10 w-full rounded-field border bg-white px-3 type-14 text-navy-900 outline-none focus:border-teal-500 md:h-[39px] md:w-[248px] xl:w-full",
            over ? "border-red-500 focus:border-red-500" : "border-grey-200",
          )}
        />
      </td>
      <td className="block md:table-cell md:py-2 md:pr-3.5">
        <p className="type-13 text-grey-600 md:w-[230px] xl:w-full">
          {firstName}
          {more > 0 && ` +${more}`}
        </p>
        {over > 0 && (
          <p id={errorId} className="pt-0.5 type-12 text-red-500 md:w-[230px] xl:w-full">
            Too long for eBay: {over} of {EBAY_MAX_NAME} characters
          </p>
        )}
      </td>
      <td className="block md:table-cell md:py-2">
        <span className="type-13 text-grey-600 md:hidden">Description: </span>
        <button type="button" onClick={onEdit} className="-my-2.5 whitespace-nowrap py-2.5 type-13-bold text-teal-500 hover:text-teal-600 md:my-0 md:py-0">
          {custom ? "Custom" : "Default"}, Edit
        </button>
      </td>
    </tr>
  );
}

/** Products that were not uploaded. Always on top of the list, with the reason and a way to fix the title. */
function FailedProducts({ ref }: { ref: Ref<HTMLDivElement> }) {
  const { publish, designs, models, caseType, setTitle, retryFailure, connectedStores } = useCreateBatch();
  if (publish.status !== "done" || publish.failures.length === 0) return <div ref={ref} />;
  const total = publish.failures.reduce((sum, f) => sum + f.count, 0);

  return (
    <div ref={ref} role="region" aria-label="Products that were not uploaded" className="mb-2 flex scroll-mt-6 flex-col gap-3 rounded-card bg-red-50 px-3 py-4 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="type-15-bold text-red-500">
          {formatNumber(total)} {total === 1 ? "product was" : "products were"} not uploaded
        </p>
        {/* TODO(api): link to the real batch id once the batch is saved. */}
        <Link href="/batches" className="py-2 type-13-bold text-teal-500 hover:text-teal-600 sm:py-0">
          Open in Generated batches
        </Link>
      </div>
      {publish.failures.map((f) => {
        const design = designs.find((d) => d.id === f.designId);
        if (!design) return null;
        const store = connectedStores.find((s) => s.id === f.storeId);
        const stillTooLong = tooLongCount(design.title, models, caseType) > 0;
        const longest = longestName(design.title, models, caseType).length;
        return (
          <div key={`${f.designId}-${f.storeId}`} className="flex flex-wrap items-center gap-3.5 rounded-card bg-white p-3 sm:flex-nowrap">
            <Tile src={design.src} className="size-12 shrink-0" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <input
                value={design.title}
                onChange={(e) => setTitle(design.id, e.target.value)}
                aria-label={`Title of ${design.title}`}
                className={cn(
                  "h-[39px] w-full rounded-field border bg-white px-3 type-14 text-navy-900 outline-none focus:border-teal-500",
                  stillTooLong ? "border-red-500" : "border-grey-200",
                )}
              />
              <p className="type-12 text-grey-600">
                <span className="font-bold text-navy-900">
                  {store?.channel ?? "Store"}: {f.count} {f.count === 1 ? "product" : "products"}
                </span>{" "}
                – {f.reason.toLowerCase()}
                {stillTooLong ? ` (${longest} now). Shorten the title.` : ". The new title fits."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => retryFailure(f.designId, f.storeId)}
              disabled={stillTooLong || f.retrying}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full max-sm:w-full border-[1.5px] border-teal-500 bg-white px-4 type-14-bold text-teal-500 hover:bg-teal-50 disabled:cursor-not-allowed disabled:border-teal-500/40 disabled:text-teal-500/45 disabled:hover:bg-white"
            >
              <RetryIcon />
              {f.retrying ? "Uploading…" : "Upload again"}
            </button>
          </div>
        );
      })}
    </div>
  );
}

function PublishTo({ onConnect }: { onConnect: () => void }) {
  const { connectedStores, selectedStoreIds, toggleStore } = useCreateBatch();
  // TODO(api): GET /stores — the stores connected in Channels.
  if (connectedStores.length === 0) {
    return (
      <section className="flex flex-col gap-1 rounded-card border border-grey-200 bg-white p-4 sm:p-6">
        <h2 className="type-card text-navy-900">Publish to</h2>
        <p className="type-14 text-grey-600">Connect a store first. Your designs and titles will be saved.</p>
        <Button variant="outline" onClick={onConnect} className="mt-1 w-full">
          Connect a store
        </Button>
      </section>
    );
  }
  return (
    <section className="flex flex-col gap-1 rounded-card border border-grey-200 bg-white p-4 sm:p-6">
      <h2 className="type-card text-navy-900">Publish to</h2>
      <ul>
        {connectedStores.map((s) => (
          <li key={s.id} className="flex items-center gap-3 py-4">
            <StoreIcon size={32} className="shrink-0" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="type-item text-navy-900">{s.channel}</span>
              <span className="truncate type-13 text-grey-600">{s.url}</span>
            </div>
            <Checkbox checked={selectedStoreIds.includes(s.id)} onChange={() => toggleStore(s.id)} aria-label={`Publish to ${s.channel} ${s.url}`} />
          </li>
        ))}
      </ul>
      <button type="button" onClick={onConnect} className="self-start py-3 type-14-bold text-teal-500 hover:text-teal-600">
        + Connect another store
      </button>
    </section>
  );
}

function Summary({ tooLong, onShowFailures }: { tooLong: Design[]; onShowFailures: () => void }) {
  const { designs, models, caseType, productCount, selectedStores, publish, startPublish, setPublishOpen } = useCreateBatch();
  const channels = [...new Set(selectedStores.map((s) => s.channel))];
  const publishing = publish.status === "publishing";
  const done = publish.status === "done";
  const canPublish = selectedStores.length > 0 && productCount > 0 && !publishing && !done;
  const uploaded = publish.targets.reduce((sum, t) => sum + t.done, 0);
  const total = publish.targets.reduce((sum, t) => sum + t.total, 0);
  const failed = publish.targets.reduce((sum, t) => sum + t.failed, 0);

  const rows: Array<[string, string]> = [
    ["Designs", formatNumber(designs.length)],
    ["Phone models", formatNumber(models.length)],
    ["Case type", caseType],
    ["Stores", channels.length ? channels.join(", ") : "None"],
  ];

  return (
    <section className="flex flex-col gap-3 rounded-card border border-grey-200 bg-white p-4 sm:p-6">
      <h2 className="type-card text-navy-900">Summary</h2>
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <span className="type-15 text-grey-600">{label}</span>
          <span className="text-right type-15-semibold text-navy-900">{value}</span>
        </div>
      ))}
      <div className="flex items-center justify-between">
        <span className="type-15 text-grey-600">Products</span>
        <span className="text-[18px] font-extrabold leading-[25px] text-teal-500">{formatNumber(productCount)}</span>
      </div>

      {tooLong.length > 0 && !done && (
        <p className="rounded-card bg-red-50 px-3.5 py-2.5 type-13 text-navy-900">
          <span className="type-13-bold text-red-500">
            {tooLong.length} {tooLong.length === 1 ? "design has" : "designs have"} names over {EBAY_MAX_NAME} characters.
          </span>{" "}
          eBay won’t accept them – shorten {tooLong.length === 1 ? "the title" : "the titles"} marked in red.
        </p>
      )}

      {publishing && (
        <button type="button" onClick={() => setPublishOpen(true)} className="flex flex-col gap-2 rounded-card bg-teal-50 px-3.5 py-3 text-left">
          <span className="flex w-full justify-between type-13-bold text-teal-700">
            Publishing… <span>{Math.round((uploaded / Math.max(1, total)) * 100)}%</span>
          </span>
          <span className="type-12 text-grey-600">It keeps going in the background. Click to see the progress.</span>
        </button>
      )}
      {done && (
        <div className={cn("flex flex-col gap-1 rounded-card px-3.5 py-3", failed ? "bg-red-50" : "bg-green-50")}>
          <span className={cn("type-13-bold", failed ? "text-red-500" : "text-green-700")}>
            {failed ? `${formatNumber(failed)} ${failed === 1 ? "product was" : "products were"} not uploaded` : "Every product is live"}
          </span>
          <span className="flex gap-3">
            <button type="button" onClick={() => setPublishOpen(true)} className="type-13-bold text-teal-500 hover:text-teal-600">
              See result
            </button>
            {failed > 0 && (
              <button type="button" onClick={onShowFailures} className="type-13-bold text-teal-500 hover:text-teal-600">
                Fix them
              </button>
            )}
          </span>
        </div>
      )}

      <Button onClick={startPublish} disabled={!canPublish} className="mt-0.5 w-full">
        {publishing ? "Publishing…" : done ? "Published" : `Publish ${formatNumber(productCount)} products`}
      </Button>
      <p className="type-13 text-grey-600">You can fix or re-import products later in Generated batches.</p>
    </section>
  );
}
