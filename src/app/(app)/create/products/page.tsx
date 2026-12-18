import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductsStep, ProductsStepFromUrl } from "../_components/products-step";

export const metadata: Metadata = { title: "Create batch – Products" };

/**
 * Figma: Create batch 2 – Products. Works when opened directly (mock designs are used).
 * `?state=no-phone-model` shows the state with no phone model picked.
 */
export default function CreateBatchProductsPage() {
  return (
    <Suspense fallback={<ProductsStep />}>
      <ProductsStepFromUrl />
    </Suspense>
  );
}
