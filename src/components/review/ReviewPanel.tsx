"use client";

import { useState } from "react";
import Image from "next/image";
import { useBundleStore } from "@/store/useBundleStore";
import { buildReviewGroups, computeTotals } from "@/lib/pricing";
import { formatPrice } from "@/lib/format";
import type { Catalog } from "@/lib/types";
import { ReviewLine } from "./ReviewLine";
import { TruckIcon } from "../icons";

export function ReviewPanel({ catalog }: { catalog: Catalog }) {
  const quantities = useBundleStore((s) => s.quantities);
  const planId = useBundleStore((s) => s.planId);
  const saveSystem = useBundleStore((s) => s.saveSystem);

  const [saved, setSaved] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);

  const groups = buildReviewGroups(catalog, { quantities, planId });
  const totals = computeTotals(groups);
  const empty = groups.length === 0;

  const handleSave = () => {
    saveSystem();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2600);
  };

  return (
    <aside className="flex flex-col rounded-3xl bg-panel p-5 sm:p-6">
      <h2 className="text-xl font-bold text-ink sm:text-2xl">Your security system</h2>
      <p className="mt-1 text-sm text-ink-soft">
        Review your personalized protection system designed to keep what matters most safe.
      </p>

      <div className="mt-5">
        {empty ? (
          <p className="rounded-xl bg-white px-4 py-8 text-center text-sm text-ink-soft">
            Your system is empty. Add cameras and accessories to get started.
          </p>
        ) : (
          groups.map((group) => (
            <div key={group.category} className="border-t border-line py-1 first:border-t-0">
              <h3 className="pt-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint">
                {group.category}
              </h3>
              <div className="divide-y divide-line">
                {group.lines.map((line) => (
                  <ReviewLine key={line.key} line={line} />
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Fast shipping */}
      <div className="mt-2 flex items-center gap-3 border-t border-line py-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-active">
          <TruckIcon className="h-5 w-5" />
        </span>
        <span className="flex-1 text-sm font-medium text-ink">Fast Shipping</span>
        <span className="text-sm font-semibold text-active">Free</span>
      </div>

      {/* Satisfaction guarantee */}
      <div className="flex items-center gap-3 border-t border-line py-4">
        <Image
          src="/images/guarantee-badge.png"
          alt="100% Wyze satisfaction guarantee"
          width={56}
          height={56}
          className="shrink-0"
        />
        <div>
          <p className="text-sm font-semibold text-ink">30-day hassle-free returns</p>
          <p className="text-xs leading-snug text-ink-soft">
            If you&apos;re not totally in love with the product, we will refund you 100%.
          </p>
        </div>
      </div>

      {/* Totals */}
      <div className="border-t border-line pt-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm font-medium text-ink">Total</p>
            <p className="text-xs text-ink-faint">
              as low as {formatPrice(totals.financingPerMonth)}/mo
            </p>
          </div>
          <div className="flex items-baseline gap-2">
            {totals.savings > 0 && (
              <span className="text-base text-ink-faint line-through">
                {formatPrice(totals.compareTotal)}
              </span>
            )}
            <span className="text-2xl font-bold text-ink">
              {formatPrice(totals.subtotal)}
            </span>
          </div>
        </div>

        {totals.savings > 0 && (
          <p
            key={Math.round(totals.savings * 100)}
            className="animate-pop mt-3 rounded-lg bg-brand/10 px-3 py-2 text-center text-sm font-semibold text-brand"
          >
            Congrats! You&apos;re saving {formatPrice(totals.savings)} on your security bundle!
          </p>
        )}

        <button
          type="button"
          onClick={() => setCheckedOut(true)}
          disabled={empty}
          className="mt-4 w-full rounded-full bg-brand py-3.5 text-sm font-semibold text-white transition-all hover:bg-brand-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span key={checkedOut ? "done" : "idle"} className="inline-block animate-fade">
            {checkedOut ? "Order confirmed — thank you! 🎉" : "Checkout"}
          </span>
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="mt-3 w-full text-center text-sm font-medium text-ink-soft underline underline-offset-2 transition-colors hover:text-ink"
        >
          <span key={saved ? "saved" : "idle"} className="inline-block animate-fade">
            {saved ? "Saved — we'll keep your system for later ✓" : "Save my system for later"}
          </span>
        </button>
      </div>
    </aside>
  );
}
