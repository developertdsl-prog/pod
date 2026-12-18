import type { Metadata } from "next";
import { ArrowRightIcon, SearchIcon } from "@/components/icons";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/cards";

export const metadata: Metadata = { title: "Page not found" };

/** Figma: Page not found. For broken links; shown inside the normal app layout. */
export default function NotFound() {
  return (
    <AppShell>
      <EmptyState
        icon={<SearchIcon size={38} className="text-teal-500" />}
        title="Page not found"
        text="The link is old or has a mistake."
        actions={
          <Button href="/dashboard" iconRight={<ArrowRightIcon />}>
            Go to Dashboard
          </Button>
        }
      />
    </AppShell>
  );
}
