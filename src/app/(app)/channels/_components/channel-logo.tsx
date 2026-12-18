import { cn } from "@/lib/cn";
import type { StoreChannel } from "@/lib/data";
import { channelInfo } from "@/lib/mock/account";

/** Figma: the 64 px Shopify / eBay letter logo in Channels. */
export function ChannelLogo({ channel }: { channel: StoreChannel }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-16 shrink-0 items-center justify-center rounded-popup text-[22px] font-extrabold leading-[30px]",
        channel === "Shopify" ? "bg-shopify-50 text-shopify-700" : "bg-coral-50 text-coral-500",
      )}
    >
      {channelInfo[channel].logo}
    </span>
  );
}
