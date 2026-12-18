import type { ReactNode } from "react";
import { CreateBatchProvider } from "./_components/create-batch-context";

/**
 * Create batch flow (Figma: Create batch 1–3). The provider keeps the designs, phone models, titles,
 * descriptions and stores while the user moves between `/create`, `/create/products` and `/create/publish`.
 */
export default function CreateLayout({ children }: { children: ReactNode }) {
  return <CreateBatchProvider>{children}</CreateBatchProvider>;
}
