"use client";

import Image from "next/image";
import { useBundleStore } from "@/store/useBundleStore";
import type { ReviewLine as Line } from "@/lib/types";
import { QuantityStepper } from "../ui/QuantityStepper";
import { PriceTag } from "../ui/PriceTag";
import { ShieldIcon } from "../icons";

export function ReviewLine({ line }: { line: Line }) {
  const increment = useBundleStore((s) => s.increment);
  const decrement = useBundleStore((s) => s.decrement);

  return (
    <div className="animate-line flex items-center gap-3 py-3">
      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-white">
        {line.image ? (
          <Image
            src={line.image}
            alt={line.title}
            fill
            sizes="44px"
            className="object-contain p-1"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-brand">
            <ShieldIcon className="h-5 w-5" />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{line.title}</p>
        {line.variantLabel && (
          <p className="text-xs text-ink-faint">{line.variantLabel}</p>
        )}
      </div>

      {line.showStepper && (
        <QuantityStepper
          variant="compact"
          value={line.quantity}
          disabled={line.required}
          onIncrement={() => increment(line.productId, line.variantId)}
          onDecrement={() => decrement(line.productId, line.variantId)}
          label={`${line.title} quantity`}
        />
      )}

      <PriceTag
        layout="inline"
        tone="brand"
        price={line.lineTotal}
        compareAtPrice={
          line.compareAtPrice != null
            ? line.compareAtPrice * line.quantity
            : undefined
        }
        billing={line.billing}
        className="shrink-0 justify-end whitespace-nowrap"
      />
    </div>
  );
}
