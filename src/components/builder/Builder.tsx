"use client";

import { useBundleStore } from "@/store/useBundleStore";
import type { Catalog } from "@/lib/types";
import { AccordionStep } from "./AccordionStep";

export function Builder({ catalog }: { catalog: Catalog }) {
  const setOpenStep = useBundleStore((s) => s.setOpenStep);
  const { steps } = catalog;

  return (
    <div>
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        Let&apos;s get started!
      </h1>

      <div className="rounded-3xl border border-line bg-white px-3 sm:px-6">
        {steps.map((step, i) => {
          const next = steps[i + 1];
          return (
            <AccordionStep
              key={step.id}
              step={step}
              onNext={next ? () => setOpenStep(next.id) : undefined}
            />
          );
        })}
      </div>
    </div>
  );
}
