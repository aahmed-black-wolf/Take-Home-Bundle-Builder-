"use client";

import { useBundleStore } from "@/store/useBundleStore";
import type { Product } from "@/lib/types";
import { PriceTag } from "../ui/PriceTag";
import { ShieldIcon, CheckIcon } from "../icons";

export function PlanCard({ plan }: { plan: Product }) {
  const planId = useBundleStore((s) => s.planId);
  const selectPlan = useBundleStore((s) => s.selectPlan);
  const selected = planId === plan.id;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => selectPlan(plan.id)}
      className={
        "relative flex w-full items-center gap-4 rounded-card border bg-white p-4 text-left transition-all duration-200 active:scale-[0.99] sm:p-5 " +
        (selected ? "border-brand shadow-card" : "border-line hover:border-ink-faint")
      }
    >
      <span
        className={
          "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl " +
          (selected ? "bg-brand/10 text-brand" : "bg-panel text-ink-soft")
        }
      >
        <ShieldIcon className="h-6 w-6" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-ink">
            {plan.title}
            {plan.highlightedTitle && (
              <span className="text-brand"> {plan.highlightedTitle}</span>
            )}
          </h3>
          {plan.badge && (
            <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold text-brand">
              {plan.badge}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm leading-snug text-ink-soft">{plan.description}</p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <PriceTag
          price={plan.price}
          compareAtPrice={plan.compareAtPrice}
          billing={plan.billing}
          tone="brand"
        />
        <span
          className={
            "flex h-6 w-6 items-center justify-center rounded-full border-2 " +
            (selected ? "border-brand bg-brand text-white" : "border-line text-transparent")
          }
        >
          <CheckIcon className="h-3.5 w-3.5" />
        </span>
      </div>
    </button>
  );
}
