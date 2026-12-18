"use client";

import Link from "next/link";
import { useState } from "react";
import { InfoIcon, LinkIcon, SparkleIcon, TokenIcon } from "@/components/icons";
import { Label } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { Checkbox, Chip } from "@/components/ui/controls";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/data";
import { AI_COUNTS, AI_CUSTOM_MAX, AI_CUSTOM_MIN, AI_EXAMPLES, AI_MS_PER_DESIGN, improvePrompt } from "@/lib/mock/create";
import { CopyLinkModal } from "./copy-link-modal";
import { aiCountValue, useCreateBatch } from "./create-batch-context";
import { CheckMark, ProgressBar, Tile } from "./step-shell";

/** Designs shown before "+ N more" (two rows of six). */
const PREVIEW = 12;

/** "etsy.com/listing/1874…  funny-dog-shirt" */
function shortLink(url: string) {
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/").filter(Boolean);
    const host = u.hostname.replace(/^www\./, "");
    if (parts.length <= 1) return `${host}/${parts[0] ?? ""}`.replace(/\/$/, "");
    const middle = parts.slice(0, -1).join("/");
    return `${host}/${middle.length > 12 ? `${middle.slice(0, 12)}…` : middle}  ${parts.at(-1)}`;
  } catch {
    return url;
  }
}

function isImageUrl(url: string) {
  return /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(url);
}

function timeLeft(designsLeft: number) {
  const seconds = Math.ceil((designsLeft * AI_MS_PER_DESIGN) / 1000);
  if (seconds <= 45) return "less than a minute left";
  const minutes = Math.round(seconds / 60);
  return `about ${minutes} ${minutes === 1 ? "minute" : "minutes"} left`;
}

/** Figma: Create batch 1 – Generate with AI (+ first time, copy from a link, generating, not enough tokens, generation failed). */
export function AiPanel({ openLinkModal = false }: { openLinkModal?: boolean }) {
  const { ai, tokens, updateAi, generate, toggleAiDesign, selectAllAi } = useCreateBatch();
  const [linkOpen, setLinkOpen] = useState(openLinkModal);
  const [improving, setImproving] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const count = aiCountValue(ai);
  const hasInput = ai.prompt.trim().length > 0 || !!ai.link;
  const isGenerating = ai.status === "generating";
  const notEnough = count !== null && count > tokens;
  const canGenerate = hasInput && count !== null && !notEnough && !isGenerating;
  const customInvalid = ai.count === "custom" && ai.customCount.trim() !== "" && count === null;

  const improve = () => {
    if (improving) return;
    if (!hasInput) {
      document.getElementById("ai-prompt")?.focus();
      return;
    }
    setImproving(true);
    // TODO(api): POST /ai/improve-prompt { prompt, link } — returns a better description the user can edit.
    setTimeout(() => {
      updateAi({ prompt: improvePrompt(ai.prompt, ai.link) });
      setImproving(false);
    }, 700);
  };

  const label = count === null ? "Generate designs" : `Generate ${formatNumber(count)} ${count === 1 ? "design" : "designs"} (${formatNumber(count)} ${count === 1 ? "token" : "tokens"})`;

  const selectedCount = ai.designs.length - ai.deselected.length;
  const shown = showAll ? ai.designs : ai.designs.slice(0, PREVIEW);
  const placeholders = isGenerating ? Math.max(0, Math.min(PREVIEW, ai.total) - ai.designs.length) : 0;
  const hidden = isGenerating ? Math.max(0, ai.total - PREVIEW) : ai.designs.length - shown.length;

  return (
    <>
      <section aria-label="Generate with AI" className="flex flex-col gap-5 rounded-card border border-grey-200 bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <TokenIcon />
            <span className="type-15-semibold text-navy-900">AI tokens:</span>
            <span className="type-15-bold text-coral-500" aria-live="polite">
              {formatNumber(tokens)} left
            </span>
          </p>
          <Button variant="outline" href="/tokens">
            Buy tokens
          </Button>
        </div>

        <label htmlFor="ai-prompt" className="type-14-bold text-navy-900">
          Describe your designs
        </label>

        <div className="flex min-w-0 flex-col gap-3.5 rounded-card border-[1.5px] border-teal-500 px-3 py-3 sm:px-4 sm:py-3.5">
          <textarea
            id="ai-prompt"
            value={ai.prompt}
            onChange={(e) => updateAi({ prompt: e.target.value })}
            placeholder="Describe what you want to see, for example: funny dogs in sunglasses, bright cartoon style"
            rows={1}
            className="field-sizing-content min-h-[23px] w-full resize-none bg-transparent type-15-paragraph text-navy-900 outline-none placeholder:text-grey-400 focus-visible:outline-none"
          />
          {ai.link && (
            <div className="flex max-w-full items-center gap-2.5 self-start rounded-card border border-grey-200 bg-grey-100 py-1.5 pl-2 pr-3">
              {isImageUrl(ai.link) ? (
                // eslint-disable-next-line @next/next/no-img-element -- any picture link the user pastes
                <img src={ai.link} alt="" className="size-8 shrink-0 rounded-[4px] object-cover" />
              ) : (
                <span className="size-8 shrink-0 rounded-[4px] bg-coral-500/35" aria-hidden="true" />
              )}
              <span className="min-w-0 max-w-[420px] truncate whitespace-pre type-13-semibold text-navy-900" title={ai.link}>
                {shortLink(ai.link)}
              </span>
              <button
                type="button"
                onClick={() => updateAi({ link: null })}
                aria-label="Remove link"
                className="-m-2 shrink-0 p-2 type-13-bold text-grey-600 hover:text-navy-900"
              >
                ✕
              </button>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setLinkOpen(true)}
              className="flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1.5 type-13-bold text-teal-500 hover:text-teal-600"
            >
              <LinkIcon />
              Copy from a link
            </button>
            <button
              type="button"
              onClick={improve}
              disabled={improving}
              className="flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1.5 type-13-bold text-teal-500 hover:text-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <SparkleIcon size={16} className={cn(improving && "animate-spin-slow")} />
              {improving ? "Improving…" : "Improve description"}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="type-13-semibold text-grey-600">Try:</span>
          {AI_EXAMPLES.map((ex) => (
            <Chip key={ex} onClick={() => updateAi({ prompt: ex })}>
              {ex}
            </Chip>
          ))}
        </div>

        <div className="flex flex-col gap-2.5">
          <p id="ai-count-label" className="type-14-bold text-navy-900">
            How many designs
          </p>
          <div role="group" aria-labelledby="ai-count-label" className="flex flex-wrap items-start gap-2.5">
            {AI_COUNTS.map((n) => (
              <Chip key={n} selected={ai.count === n} onClick={() => updateAi({ count: n })}>
                {n}
              </Chip>
            ))}
            <Chip selected={ai.count === "custom"} onClick={() => updateAi({ count: "custom" })}>
              Custom
            </Chip>
            {ai.count === "custom" && (
              <div className="flex flex-col gap-1">
                <input
                  autoFocus
                  inputMode="numeric"
                  value={ai.customCount}
                  onChange={(e) => updateAi({ customCount: e.target.value })}
                  placeholder={`${AI_CUSTOM_MIN}–${formatNumber(AI_CUSTOM_MAX)}`}
                  aria-label="Number of designs"
                  aria-invalid={customInvalid || undefined}
                  className={cn(
                    "h-10 w-[120px] rounded-full border bg-white px-4 type-14-semibold text-navy-900 outline-none placeholder:font-normal placeholder:text-grey-400 focus:border-teal-500",
                    customInvalid ? "border-red-500" : "border-grey-200",
                  )}
                />
                {customInvalid && (
                  <p role="alert" className="pl-1 type-13-semibold text-red-500">
                    Enter a number from {AI_CUSTOM_MIN} to {formatNumber(AI_CUSTOM_MAX)}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 max-sm:justify-center">
          <Button onClick={generate} disabled={!canGenerate} className="max-sm:w-full max-sm:px-4! max-sm:whitespace-normal! max-sm:text-center">
            {isGenerating ? "Generating…" : label}
          </Button>
          {/* Designer's question in Figma: Claude writes text but doesn't draw pictures — name the image service here once it is chosen. */}
          <span className="type-13 text-grey-600">Powered by Claude</span>
        </div>

        {notEnough && !isGenerating && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-card bg-coral-50 px-4 py-3.5 sm:flex-nowrap sm:px-[18px]">
            <span aria-hidden="true" className="flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-coral-500 text-[11px] font-extrabold leading-none text-coral-500">
              i
            </span>
            <p className="min-w-0 flex-1 type-15 text-navy-900">
              You need {formatNumber(count!)} tokens for {formatNumber(count!)} designs, you have {formatNumber(tokens)}. Buy more tokens or choose fewer designs.
            </p>
            <Link href="/tokens" className="py-2 type-15-bold text-teal-500 hover:text-teal-600 max-sm:ml-[30px] sm:py-0">
              Buy tokens
            </Link>
          </div>
        )}

        {ai.status === "failed" && (
          <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-card bg-red-50 px-4 py-3.5 sm:flex-nowrap sm:px-[18px]">
            <InfoIcon className="shrink-0 text-red-500" />
            <p className="min-w-0 flex-1 type-15 text-navy-900">
              We couldn’t make your designs. Your {formatNumber(ai.refunded)} tokens are back on your balance.
            </p>
            <button type="button" onClick={generate} disabled={!canGenerate} className="py-2 type-15-bold text-teal-500 hover:text-teal-600 disabled:opacity-45 max-sm:ml-7 sm:py-0">
              Try again
            </button>
          </div>
        )}
      </section>

      {(isGenerating || ai.status === "done") && (
        <section className="flex flex-col gap-4" aria-live="polite">
          {isGenerating ? (
            <>
              <h2 className="type-card text-navy-900">Generating {formatNumber(ai.total)} designs…</h2>
              <div className="flex flex-col gap-2">
                <ProgressBar value={ai.designs.length} max={ai.total} label="Generation progress" />
                <p className="type-14 text-grey-600">
                  {ai.designs.length} of {formatNumber(ai.total)} ready, {timeLeft(ai.total - ai.designs.length)}. You can leave this page, generation will continue.
                </p>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h2 className="type-card text-navy-900">
                  {formatNumber(ai.designs.length)} {ai.designs.length === 1 ? "design" : "designs"} generated
                </h2>
                <Label tone="teal">{formatNumber(selectedCount)} selected</Label>
              </div>
              <div className="flex items-center gap-6">
                <Checkbox
                  checked={selectedCount === ai.designs.length}
                  onChange={selectAllAi}
                  label={<span className="type-14-semibold">Select all</span>}
                />
                <button type="button" onClick={generate} disabled={!canGenerate} className="py-2.5 type-14-bold text-teal-500 hover:text-teal-600 disabled:opacity-45 sm:py-0">
                  Regenerate
                </button>
              </div>
            </div>
          )}

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-6">
            {shown.map((d) => {
              const selected = !ai.deselected.includes(d.id);
              return (
                <li key={d.id}>
                  {isGenerating ? (
                    <Tile src={d.src} alt={d.title} className="h-[165px]" />
                  ) : (
                    <button type="button" aria-pressed={selected} aria-label={d.title} onClick={() => toggleAiDesign(d.id)} className="block w-full rounded-card">
                      <Tile src={d.src} className="h-[165px]">
                        <CheckMark checked={selected} className="absolute left-2.5 top-2.5" />
                      </Tile>
                    </button>
                  )}
                </li>
              );
            })}
            {Array.from({ length: placeholders }, (_, i) => (
              <li key={`waiting-${i}`}>
                <Tile className="h-[165px] opacity-45" />
              </li>
            ))}
          </ul>

          {hidden > 0 && !isGenerating && (
            <button type="button" onClick={() => setShowAll(true)} className="self-start type-14-bold text-teal-500 hover:text-teal-600">
              + {formatNumber(hidden)} more {hidden === 1 ? "design" : "designs"}
            </button>
          )}
          {showAll && ai.designs.length > PREVIEW && !isGenerating && (
            <button type="button" onClick={() => setShowAll(false)} className="self-start type-14-bold text-teal-500 hover:text-teal-600">
              Show less
            </button>
          )}
          {isGenerating && hidden > 0 && <p className="type-14-bold text-teal-500">+ {formatNumber(hidden)} more on the way</p>}
        </section>
      )}

      <CopyLinkModal open={linkOpen} onClose={() => setLinkOpen(false)} onAdd={(link) => updateAi({ link })} />
    </>
  );
}
