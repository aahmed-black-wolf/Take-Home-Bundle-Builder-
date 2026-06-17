import { lineKey, NO_VARIANT } from "./catalog";
import type {
  Catalog,
  ReviewGroup,
  ReviewLine,
  Totals,
} from "./types";

export interface Selection {
  quantities: Record<string, number>;
  planId: string | null;
}

/** Total quantity of a product across all of its variants. */
export function productQuantity(
  quantities: Record<string, number>,
  productId: string,
  variantIds: string[]
): number {
  if (variantIds.length === 0) {
    return quantities[lineKey(productId, NO_VARIANT)] ?? 0;
  }
  return variantIds.reduce(
    (sum, vId) => sum + (quantities[lineKey(productId, vId)] ?? 0),
    0
  );
}

/** Distinct products chosen in a step — drives the "N selected" badge. */
export function stepSelectedCount(
  catalog: Catalog,
  stepId: string,
  selection: Selection
): number {
  const step = catalog.steps.find((s) => s.id === stepId);
  if (!step) return 0;

  if (step.selectionType === "single") {
    return step.products.some((p) => p.id === selection.planId) ? 1 : 0;
  }

  return step.products.reduce((count, product) => {
    const qty = productQuantity(
      selection.quantities,
      product.id,
      product.variants.map((v) => v.id)
    );
    return count + (qty > 0 ? 1 : 0);
  }, 0);
}

/** Resolves the catalog + selection into grouped review lines. */
export function buildReviewGroups(
  catalog: Catalog,
  selection: Selection
): ReviewGroup[] {
  const groups: ReviewGroup[] = [];

  for (const step of catalog.steps) {
    const lines: ReviewLine[] = [];

    for (const product of step.products) {
      if (step.selectionType === "single") {
        if (product.id !== selection.planId) continue;
        lines.push({
          key: product.id,
          productId: product.id,
          variantId: NO_VARIANT,
          category: step.category,
          title: product.title,
          image: product.image,
          icon: product.icon,
          unitPrice: product.price,
          compareAtPrice: product.compareAtPrice,
          quantity: 1,
          lineTotal: product.price,
          billing: product.billing,
          showStepper: false,
        });
        continue;
      }

      const variants =
        product.variants.length > 0
          ? product.variants
          : [{ id: NO_VARIANT, label: "" }];

      for (const variant of variants) {
        const quantity = selection.quantities[lineKey(product.id, variant.id)] ?? 0;
        if (quantity <= 0) continue;
        lines.push({
          key: lineKey(product.id, variant.id),
          productId: product.id,
          variantId: variant.id,
          category: step.category,
          title: product.title,
          variantLabel: variant.label || undefined,
          image: variant.swatch || product.image,
          icon: product.icon,
          unitPrice: product.price,
          compareAtPrice: product.compareAtPrice,
          quantity,
          lineTotal: product.price * quantity,
          required: product.required,
          showStepper: true,
        });
      }
    }

    if (lines.length > 0) groups.push({ category: step.category, lines });
  }

  return groups;
}

export function computeTotals(groups: ReviewGroup[]): Totals {
  let subtotal = 0;
  let compareTotal = 0;

  for (const group of groups) {
    for (const line of group.lines) {
      subtotal += line.lineTotal;
      const compareUnit = line.compareAtPrice ?? line.unitPrice;
      compareTotal += compareUnit * line.quantity;
    }
  }

  const savings = Math.max(0, compareTotal - subtotal);
  // Illustrative 12-month financing figure shown as "as low as $X/mo".
  const financingPerMonth = subtotal / 12;

  return { subtotal, compareTotal, savings, financingPerMonth };
}
