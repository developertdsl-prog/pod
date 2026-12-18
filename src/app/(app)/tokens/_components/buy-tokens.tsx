"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { CheckIcon, InfoIcon, TokenIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatNumber, user } from "@/lib/data";
import { DEFAULT_PACKAGE, tokenPackages } from "@/lib/mock/account";
import { ChangeCardModal } from "../../payments/_components/change-card-modal";

type Step = "choose" | "success" | "failed";

/** Reads `?state=success` or `?state=failed`. Must be rendered inside <Suspense>. */
export function BuyTokensWithState() {
  const state = useSearchParams().get("state");
  const initial: Step = state === "success" || state === "failed" ? state : "choose";
  return <BuyTokens key={initial} initialStep={initial} />;
}

/**
 * Figma: Buy tokens pop-up, with "Payment successful" and "Payment failed".
 * 1 token = 1 design. Payment is a mock: nothing is charged and no card details are collected here.
 */
export function BuyTokens({ initialStep = "choose" }: { initialStep?: Step }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(initialStep);
  // With ?state=success the default package was just bought.
  const [balance, setBalance] = useState(initialStep === "success" ? user.tokens + DEFAULT_PACKAGE : user.tokens);
  const [selected, setSelected] = useState(DEFAULT_PACKAGE);
  const [paying, setPaying] = useState(false);
  const [cardModal, setCardModal] = useState(false);

  const pack = tokenPackages.find((p) => p.tokens === selected) ?? tokenPackages[1];

  function close() {
    if (window.history.length > 1) router.back();
    else router.push("/payments");
  }

  function pay() {
    setPaying(true);
    // TODO(api): use the payment provider's hosted checkout. Create a checkout session for `pack`,
    // redirect to it, and read the result (paid / declined) when the provider sends the user back.
    setTimeout(() => {
      setPaying(false);
      setBalance((b) => b + pack.tokens);
      setStep("success");
    }, 1200);
  }

  if (step === "success") {
    return (
      <Window width={520} className="items-center gap-5 px-6 py-10 text-center sm:px-10 sm:py-12">
        <span className="flex size-[72px] items-center justify-center rounded-full bg-green-50">
          <CheckIcon size={32} className="text-green-500" />
        </span>
        <h1 className="type-page text-navy-900">{formatNumber(pack.tokens)} tokens added</h1>
        <p className="max-w-[420px] type-15 text-grey-600">
          Your balance is now {formatNumber(balance)} tokens. A receipt was sent to your email.
        </p>
        <Button href="/create">Continue generating</Button>
      </Window>
    );
  }

  if (step === "failed") {
    return (
      <Window width={520} className="items-center gap-5 p-6 text-center sm:p-10">
        <span className="flex size-[72px] items-center justify-center rounded-full bg-red-50">
          <InfoIcon size={34} className="text-red-500" />
        </span>
        <h1 className="type-popup text-navy-900">Payment didn’t go through</h1>
        <p className="max-w-[420px] type-15 text-grey-600">
          No money was taken from your card. Check the card details or try another card.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Button variant="outline" onClick={() => setCardModal(true)}>
            Change card
          </Button>
          <Button onClick={() => setStep("choose")}>Try again</Button>
        </div>
        <ChangeCardModal
          open={cardModal}
          onClose={() => setCardModal(false)}
          onDone={() => {
            setCardModal(false);
            setStep("choose");
          }}
        />
      </Window>
    );
  }

  return (
    <Window width={600} className="gap-6 p-6 sm:p-10">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="type-page text-navy-900">Buy AI tokens</h1>
          <p className="type-15 text-grey-600">1 token = 1 design</p>
        </div>
        <button type="button" onClick={close} aria-label="Close" className="relative -mr-1 px-1 text-[20px] leading-[27px] text-grey-600 after:absolute after:-inset-2 after:content-[''] hover:text-navy-900">
          ✕
        </button>
      </div>

      <div className="flex items-center gap-2 rounded-card bg-grey-100 px-[18px] py-3.5">
        <TokenIcon />
        <span className="type-15-semibold text-navy-900">Your balance:</span>
        <span className="type-15-bold text-coral-500">{formatNumber(balance)} tokens</span>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">Token package</legend>
        {tokenPackages.map((p) => {
          const on = p.tokens === selected;
          return (
            <label
              key={p.tokens}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-card py-[18px] transition-colors sm:gap-4",
                on ? "border-[1.5px] border-teal-500 bg-teal-50 px-[15.5px] sm:px-[19.5px]" : "border border-grey-200 bg-white px-4 hover:border-teal-500 sm:px-5",
              )}
            >
              <input
                type="radio"
                name="package"
                value={p.tokens}
                checked={on}
                onChange={() => setSelected(p.tokens)}
                className={cn(
                  "size-5 shrink-0 cursor-pointer appearance-none rounded-full bg-white",
                  on ? "border-[6px] border-teal-500" : "border-[1.5px] border-grey-400",
                )}
              />
              <span className="flex flex-1 flex-col gap-0.5">
                <span className="type-17-bold text-navy-900">{formatNumber(p.tokens)} tokens</span>
                <span className="type-14 text-grey-600">{p.perDesign} per design</span>
              </span>
              <span className={cn("type-section", on ? "text-teal-500" : "text-navy-900")}>${p.price}</span>
            </label>
          );
        })}
      </fieldset>

      <div className="flex items-center justify-between">
        <span className="text-[17px] font-semibold leading-[23px] text-grey-600">Total</span>
        <span className="type-page text-navy-900">${pack.price}</span>
      </div>

      <Button onClick={pay} disabled={paying} className="w-full">
        {paying ? "Processing payment…" : `Buy ${formatNumber(pack.tokens)} tokens for $${pack.price}`}
      </Button>

      <p className="type-13 text-grey-600">Pay by card. Tokens are added to your balance right after payment.</p>
    </Window>
  );
}

/** The pop-up box from Figma, shown in the page so /tokens can be opened directly. */
function Window({ width, className, children }: { width: number; className?: string; children: ReactNode }) {
  return (
    <div className="flex justify-center pt-2 sm:pt-6">
      <section style={{ maxWidth: width }} className={cn("flex w-full flex-col rounded-popup bg-white shadow-popup", className)}>
        {children}
      </section>
    </div>
  );
}
