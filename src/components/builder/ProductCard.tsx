"use client";

import Image from "next/image";
import { useBundleStore, NO_VARIANT } from "@/store/useBundleStore";
import { lineKey } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { QuantityStepper } from "../ui/QuantityStepper";
import { PriceTag } from "../ui/PriceTag";
import { VariantSelector } from "./VariantSelector";

export function ProductCard({ product }: { product: Product }) {
  const hasVariants = product.variants.length > 0;

  const quantities = useBundleStore((s) => s.quantities);
  const activeVariantMap = useBundleStore((s) => s.activeVariant);
  const increment = useBundleStore((s) => s.increment);
  const decrement = useBundleStore((s) => s.decrement);
  const setActiveVariant = useBundleStore((s) => s.setActiveVariant);

  const activeVariantId = hasVariants
    ? activeVariantMap[product.id] ?? product.variants[0].id
    : NO_VARIANT;

  // Stepper is bound to whichever variant is currently selected.
  const activeQty = quantities[lineKey(product.id, activeVariantId)] ?? 0;

  // The card highlights when any variant of the product is chosen.
  const totalQty = hasVariants
    ? product.variants.reduce(
        (sum, v) => sum + (quantities[lineKey(product.id, v.id)] ?? 0),
        0
      )
    : activeQty;

  const selected = totalQty > 0;

  return (
    <article
      className={
        "relative flex flex-col rounded-card border bg-white p-3 transition-all duration-200 sm:p-5 " +
        (selected
          ? "border-brand shadow-card"
          : "border-line hover:-translate-y-0.5 hover:shadow-card")
      }
    >
      {product.badge && (
        <span className="animate-fade absolute left-4 top-4 z-10 rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-white">
          {product.badge}
        </span>
      )}

      <div className="flex flex-1 gap-4">
        <div className="relative mt-6 aspect-square w-20 shrink-0 sm:w-24">
          {product.image && (
            <Image
              src={product.image}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 80px, 112px"
              className="object-contain"
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="text-base font-semibold leading-snug text-ink sm:text-lg">
            {product.title}
          </h3>
          <p className="mt-1 text-sm leading-snug text-ink-soft">
            {product.description}{" "}
            {product.learnMoreUrl && (
              <a
                href={product.learnMoreUrl}
                className="font-semibold text-brand underline underline-offset-2"
              >
                Learn More
              </a>
            )}
          </p>

          {hasVariants && (
            <div className="mt-3">
              <VariantSelector
                variants={product.variants}
                activeId={activeVariantId}
                onSelect={(id) => setActiveVariant(product.id, id)}
              />
            </div>
          )}

          <div className="mt-auto flex items-end justify-between gap-2 pt-4">
            <div className="shrink-0">
              <QuantityStepper
                value={activeQty}
                onIncrement={() => increment(product.id, activeVariantId)}
                onDecrement={() => decrement(product.id, activeVariantId)}
                label={`${product.title} quantity`}
              />
            </div>
            <PriceTag
              className="shrink-0"
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              billing={product.billing}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
