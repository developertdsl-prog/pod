import type { Metadata } from "next";
import { ArrowRightIcon, SearchIcon } from "@/components/icons";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/cards";

export const metadata: Metadata = { title: "Page not found" };

/** Figma: Page not found. For broken links; shown inside the normal app layout. */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh min-w-[1440px] flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="w-[1200px] shrink-0 px-16 pb-14 pt-10">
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
        </main>
      </div>
      <Footer />
    </div>
  );
}
