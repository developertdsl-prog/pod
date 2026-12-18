import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { MyDesigns } from "./_components/my-designs";

export const metadata: Metadata = { title: "My designs" };

/** Figma: My designs. Opens from the menu and from "Collections" in the footer. */
export default function MyDesignsPage() {
  return (
    <Suspense fallback={<PageHeader title="My designs" subtitle="All designs you uploaded or generated with AI" />}>
      <MyDesigns />
    </Suspense>
  );
}
