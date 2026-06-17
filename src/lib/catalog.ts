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

export interface PersistedSelection {
  quantities: Record<string, number>;
  planId: string | null;
  activeVariant: Record<string, string>;
}

/**
 * Defensively coerces a persisted payload (which may be stale, hand-edited, or
 * from an older schema) into valid selection state. Unknown products/variants,
 * non-positive or non-numeric quantities, and invalid plan ids are dropped so a
 * bad localStorage value can never break rendering.
 */
export function sanitizePersisted(
  catalog: Catalog,
  raw: unknown
): PersistedSelection | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Partial<PersistedSelection>;

  const validQtyKeys = new Set<string>();
  const variantIdsByProduct = new Map<string, Set<string>>();
  const planIds = new Set<string>();

  for (const step of catalog.steps) {
    for (const product of step.products) {
      if (step.selectionType === "single") {
        planIds.add(product.id);
        continue;
      }
      if (product.variants.length === 0) {
        validQtyKeys.add(lineKey(product.id, NO_VARIANT));
      } else {
        const ids = new Set(product.variants.map((v) => v.id));
        variantIdsByProduct.set(product.id, ids);
        for (const id of ids) validQtyKeys.add(lineKey(product.id, id));
      }
    }
  }

  const quantities: Record<string, number> = {};
  if (data.quantities && typeof data.quantities === "object" && !Array.isArray(data.quantities)) {
    for (const [key, value] of Object.entries(data.quantities)) {
      const qty = Math.floor(Number(value));
      if (validQtyKeys.has(key) && Number.isFinite(qty) && qty > 0) {
        quantities[key] = qty;
      }
    }
  }

  const planId =
    typeof data.planId === "string" && planIds.has(data.planId) ? data.planId : null;

  const activeVariant: Record<string, string> = {};
  if (data.activeVariant && typeof data.activeVariant === "object" && !Array.isArray(data.activeVariant)) {
    for (const [productId, variantId] of Object.entries(data.activeVariant)) {
      const ids = variantIdsByProduct.get(productId);
      if (ids && typeof variantId === "string" && ids.has(variantId)) {
        activeVariant[productId] = variantId;
      }
    }
  }

  return { quantities, planId, activeVariant };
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
