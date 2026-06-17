import type { Catalog, Product, Step } from "./types";

export const CATALOG_QUERY_KEY = ["catalog"] as const;

export const NO_VARIANT = "default";

export function lineKey(productId: string, variantId: string): string {
  return `${productId}:${variantId}`;
}

/**
 * Server-side data source. Reading the JSON module directly keeps the
 * server prefetch dependency-free; the `/api/catalog` route serves the same
 * payload for any client-initiated refetch.
 */
export async function getCatalogFromSource(): Promise<Catalog> {
  const data = (await import("@/data/catalog.json")).default;
  return data as Catalog;
}

/** Client query function — hits the small backend route (bonus). */
export async function fetchCatalog(): Promise<Catalog> {
  const res = await fetch("/api/catalog");
  if (!res.ok) throw new Error("Failed to load catalog");
  return res.json();
}

export function flattenProducts(catalog: Catalog): Product[] {
  return catalog.steps.flatMap((step) => step.products);
}

export function findProduct(
  catalog: Catalog,
  productId: string
): { step: Step; product: Product } | undefined {
  for (const step of catalog.steps) {
    const product = step.products.find((p) => p.id === productId);
    if (product) return { step, product };
  }
  return undefined;
}

/** Builds the default selection state from the catalog seed values. */
export function buildSeedState(catalog: Catalog): {
  quantities: Record<string, number>;
  planId: string | null;
  activeVariant: Record<string, string>;
} {
  const quantities: Record<string, number> = {};
  const activeVariant: Record<string, string> = {};
  let planId: string | null = null;

  for (const step of catalog.steps) {
    for (const product of step.products) {
      if (step.selectionType === "single") {
        if (product.initialSelected) planId = product.id;
        continue;
      }
      if (product.variants.length === 0) {
        if (product.initialQuantity) {
          quantities[lineKey(product.id, NO_VARIANT)] = product.initialQuantity;
        }
      } else {
        // The active chip defaults to the first variant, or the seeded one.
        activeVariant[product.id] = product.variants[0].id;
        for (const variant of product.variants) {
          if (variant.initialQuantity) {
            quantities[lineKey(product.id, variant.id)] = variant.initialQuantity;
            activeVariant[product.id] = variant.id;
          }
        }
      }
    }
  }

  return { quantities, planId, activeVariant };
}
