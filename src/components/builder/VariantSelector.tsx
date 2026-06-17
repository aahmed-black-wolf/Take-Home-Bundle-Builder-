"use client";

import Image from "next/image";
import type { Variant } from "@/lib/types";

interface Props {
  variants: Variant[];
  activeId: string;
  onSelect: (variantId: string) => void;
}

export function VariantSelector({ variants, activeId, onSelect }: Props) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Choose a color">
      {variants.map((variant) => {
        const active = variant.id === activeId;
        return (
          <button
            key={variant.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelect(variant.id)}
            className={
              "flex items-center gap-1.5 rounded-chip border px-2 py-1 text-[13px] font-medium transition-all active:scale-95 " +
              (active
                ? "border-active text-ink ring-1 ring-active"
                : "border-line text-ink-soft hover:border-ink-faint")
            }
          >
            {variant.swatch && (
              <span className="relative h-4 w-4 overflow-hidden rounded bg-panel">
                <Image
                  src={variant.swatch}
                  alt=""
                  fill
                  sizes="16px"
                  className="object-contain"
                />
              </span>
            )}
            <span>{variant.label}</span>
          </button>
        );
      })}
    </div>
  );
}
