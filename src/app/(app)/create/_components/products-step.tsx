"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PhoneIcon } from "@/components/icons";
import { Label } from "@/components/ui/badges";
import { PhoneCase } from "@/components/ui/cards";
import { Checkbox, ChipGroup } from "@/components/ui/controls";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/data";
import { CASE_TYPES, allPhoneModels, phoneBrands, productName } from "@/lib/mock/create";
import { useCreateBatch, type Scenario } from "./create-batch-context";
import { StepActions, StepShell, useScenario } from "./step-shell";

/** Phone models shown in "How your products will look" before "+N more". */
const PREVIEW_MODELS = 6;

/** A few models from every brand (Figma: iPhone 17 Pro Max, iPhone 17, Galaxy S25 Ultra, …), in list order. */
function previewPick(models: string[]) {
  const byBrand = phoneBrands.map((b) => b.models.filter((m) => models.includes(m)));
  const picks: string[][] = byBrand.map(() => []);
  let left = PREVIEW_MODELS;
  for (let round = 0; left > 0 && byBrand.some((list) => list.length > round); round++) {
    byBrand.forEach((list, i) => {
      if (left > 0 && list[round]) {
        picks[i].push(list[round]);
        left--;
      }
    });
  }
  return picks.flat();
}

/** Reads `?state=no-phone-model`. Must be rendered inside <Suspense>. */
export function ProductsStepFromUrl() {
  const state = useSearchParams().get("state");
  return <ProductsStep scenario={state === "no-phone-model" ? (state as Scenario) : undefined} />;
}

/** Figma: Create batch 2 – Products (+ no phone model picked). */
export function ProductsStep({ scenario }: { scenario?: Scenario }) {
  useScenario(scenario);
  const { designs, models, setModels, caseType, setCaseType, productCount } = useCreateBatch();
  const [designIndex, setDesignIndex] = useState(0);
  const [bigModel, setBigModel] = useState<string | null>(null);
  const [showAllModels, setShowAllModels] = useState(false);

  // Keep the order of the lists, not the order of the clicks.
  const selected = allPhoneModels.filter((m) => models.includes(m));
  const setSelected = (next: string[]) => setModels(allPhoneModels.filter((m) => next.includes(m)));
  const toggle = (model: string) => setSelected(models.includes(model) ? models.filter((m) => m !== model) : [...models, model]);
  const allSelected = selected.length === allPhoneModels.length;

  const design = designs[designIndex % designs.length];
  const previewModels = showAllModels ? selected : previewPick(models);
  const moreModels = selected.length - previewModels.length;

  return (
    <StepShell
      step={2}
      icon={<PhoneIcon size={30} />}
      title="2. Choose products"
      subtitle={`Your ${formatNumber(designs.length)} ${designs.length === 1 ? "design" : "designs"} will be placed on every phone model you select`}
    >
      <section className="flex flex-col gap-5 rounded-card border border-grey-200 bg-white p-4 sm:flex-row sm:gap-12 sm:p-6">
        <div className="flex flex-col gap-2.5">
          <p className="type-14-bold text-navy-900">Product</p>
          <p className="flex items-center gap-3">
            <PhoneIcon size={32} />
            <span className="type-card text-navy-900">Phone case</span>
          </p>
        </div>
        <div className="flex flex-col gap-2.5">
          <p className="type-14-bold text-navy-900">
            Case type
          </p>
          <ChipGroup label="Case type" options={CASE_TYPES.map((c) => ({ value: c, label: c }))} value={caseType} onChange={setCaseType} />
        </div>
      </section>

      {selected.length > 0 && design && (
        <section className="flex min-w-0 flex-col gap-4 rounded-card border border-grey-200 bg-white p-4 sm:p-6">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="type-card text-navy-900">How your products will look</h2>
              <p className="type-14 text-grey-600">First design on the selected models. Click a model to see it bigger.</p>
            </div>
            <p className="flex min-w-0 items-center gap-2 type-14 text-grey-600">
              Design:
              <button
                type="button"
                onClick={() => setDesignIndex((i) => (i + 1) % designs.length)}
                title={designs.length > 1 ? "Show the next design" : undefined}
                className="min-w-0 max-w-[280px] truncate py-2.5 type-14-bold text-teal-500 hover:text-teal-600 md:py-0"
              >
                {design.title}
              </button>
            </p>
          </div>
          <ul className={cn("-mx-4 -my-1 flex gap-3 overflow-x-auto px-4 py-1 sm:-mx-6 sm:gap-4 sm:px-6", showAllModels && "sm:flex-wrap")}>
            {previewModels.map((m) => (
              <li key={m} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setBigModel(m)}
                  className="flex w-[128px] flex-col items-center gap-2.5 rounded-card transition-transform hover:-translate-y-0.5 sm:w-[141px]"
                  aria-label={`See ${productName(design.title, m, caseType)} bigger`}
                >
                  <PhoneCase src={design.src} />
                  <span className="type-13-semibold text-navy-900">{m}</span>
                </button>
              </li>
            ))}
            {moreModels > 0 && (
              <li className="flex h-[200px] w-20 shrink-0 items-center justify-center">
                <button type="button" onClick={() => setShowAllModels(true)} className="type-14-bold text-teal-500 hover:text-teal-600">
                  +{moreModels} more
                </button>
              </li>
            )}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-5 rounded-card border border-grey-200 bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="type-card text-navy-900">Variations (phone models)</h2>
            <Label tone="teal">{selected.length} selected</Label>
          </div>
          <Checkbox
            checked={allSelected}
            onChange={(on) => setSelected(on ? allPhoneModels : [])}
            label={<span className="type-14-semibold">Select all models</span>}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-6">
          {phoneBrands.map((brand) => {
            const brandAll = brand.models.every((m) => models.includes(m));
            return (
              <div key={brand.name} role="group" aria-label={brand.name} className="flex flex-col gap-1 rounded-card bg-grey-100 p-4">
                <div className="flex items-center justify-between pb-2">
                  <h3 className="type-item text-navy-900">{brand.name}</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setSelected(brandAll ? models.filter((m) => !brand.models.includes(m)) : [...models, ...brand.models])
                    }
                    className="-my-3 py-3 type-13-bold text-teal-500 hover:text-teal-600"
                  >
                    {brandAll ? "Clear" : "Select all"}
                  </button>
                </div>
                {brand.models.map((m) => {
                  const on = models.includes(m);
                  return (
                    <Checkbox
                      key={m}
                      checked={on}
                      onChange={() => toggle(m)}
                      className="px-1 py-2"
                      label={<span className={on ? "font-semibold" : undefined}>{m}</span>}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </section>

      {selected.length > 0 ? (
        <section className="flex flex-col items-start gap-x-4 gap-y-1 rounded-card bg-teal-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-5" aria-live="polite">
          <p className="flex flex-wrap items-center gap-x-3">
            <span className="text-[18px] font-semibold leading-[25px] text-navy-900">
              {formatNumber(designs.length)} {designs.length === 1 ? "design" : "designs"}&nbsp;&nbsp;×&nbsp;&nbsp;{selected.length}{" "}
              {selected.length === 1 ? "phone model" : "phone models"}&nbsp;&nbsp;=
            </span>
            <span className="text-[26px] font-extrabold leading-[35px] text-teal-500">{formatNumber(productCount)} products</span>
          </p>
          <span className="type-15-semibold text-grey-600">{caseType}</span>
        </section>
      ) : (
        <section role="status" className="flex flex-col items-start gap-x-4 gap-y-1 rounded-card bg-coral-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-5">
          <p className="text-[18px] font-semibold leading-[25px] text-navy-900">Choose at least one phone model to continue</p>
          <span className="type-15-semibold text-grey-600">{caseType}</span>
        </section>
      )}

      <StepActions backHref="/create" next={{ label: "Next: preview & publish", href: "/create/publish", disabled: selected.length === 0 }} />

      <Modal open={!!bigModel} onClose={() => setBigModel(null)} width={560} title={bigModel ?? ""} description={bigModel ? productName(design?.title ?? "", bigModel, caseType) : undefined}>
        <div className="flex justify-center rounded-card bg-grey-100 py-8">
          <PhoneCase src={design?.src} scale={1.8} />
        </div>
      </Modal>
    </StepShell>
  );
}
