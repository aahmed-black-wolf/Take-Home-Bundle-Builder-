"use client";

import { useBundleStore } from "@/store/useBundleStore";
import { productQuantity } from "@/lib/pricing";
import type { Step } from "@/lib/types";
import { StepIcon, ChevronIcon } from "../icons";
import { ProductCard } from "./ProductCard";
import { PlanCard } from "./PlanCard";

interface Props {
  step: Step;
  onNext?: () => void;
}

export function AccordionStep({ step, onNext }: Props) {
  const open = useBundleStore((s) => s.openStepId === step.id);
  const toggleStep = useBundleStore((s) => s.toggleStep);
  const quantities = useBundleStore((s) => s.quantities);
  const planId = useBundleStore((s) => s.planId);

  const selectedCount =
    step.selectionType === "single"
      ? step.products.some((p) => p.id === planId)
        ? 1
        : 0
      : step.products.reduce(
          (count, p) =>
            count +
            (productQuantity(quantities, p.id, p.variants.map((v) => v.id)) > 0
              ? 1
              : 0),
          0
        );

  const isSingle = step.selectionType === "single";

  return (
    <section className="border-t border-line first:border-t-0">
      <button
        type="button"
        onClick={() => toggleStep(step.id)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
      >
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint">
            Step {step.index} of {step.total}
          </p>
          <div className="mt-2 flex items-center gap-3">
            <StepIcon name={step.icon} className="h-6 w-6 shrink-0 text-ink" />
            <h2 className="truncate text-xl font-bold text-ink sm:text-2xl">
              {step.title}
            </h2>
          </div>
        </div>

        <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand">
          {selectedCount > 0 && (
            <span key={selectedCount} className="animate-pop whitespace-nowrap">
              {selectedCount} selected
            </span>
          )}
          <ChevronIcon
            className={
              "h-4 w-4 transition-transform duration-300 " + (open ? "rotate-180" : "")
            }
          />
        </span>
      </button>

      {/* grid-rows 0fr→1fr gives a smooth height transition without measuring. */}
      <div
        className={
          "grid transition-[grid-template-rows] duration-300 ease-out " +
          (open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")
        }
      >
        <div className="overflow-hidden" aria-hidden={!open}>
          <div
            className={
              "rounded-2xl bg-panel p-3 sm:p-5 " + (open ? "" : "pointer-events-none")
            }
          >
            <div
              className={
                isSingle
                  ? "grid grid-cols-1 gap-3 sm:gap-4"
                  : "grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2"
              }
            >
              {step.products.map((product) =>
                isSingle ? (
                  <PlanCard key={product.id} plan={product} />
                ) : (
                  <ProductCard key={product.id} product={product} />
                )
              )}
            </div>

            {step.nextLabel && onNext && (
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  tabIndex={open ? 0 : -1}
                  onClick={onNext}
                  className="rounded-full bg-brand px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-brand-dark active:scale-95"
                >
                  {step.nextLabel}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
