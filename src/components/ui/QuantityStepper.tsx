"use client";

import { MinusIcon, PlusIcon } from "../icons";

interface Props {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  disabled?: boolean;
  /** "card" = bordered pill on product cards; "compact" = review-panel rows. */
  variant?: "card" | "compact";
  label?: string;
}

export function QuantityStepper({
  value,
  onIncrement,
  onDecrement,
  disabled = false,
  variant = "card",
  label = "Quantity",
}: Props) {
  const minusDisabled = disabled || value <= 0;
  const compact = variant === "compact";
  const btn =
    "flex items-center justify-center rounded-lg border border-line text-ink transition-all enabled:active:scale-90 disabled:opacity-40 disabled:cursor-not-allowed enabled:hover:bg-panel enabled:hover:border-ink-faint " +
    (compact ? "h-7 w-7" : "h-9 w-9");

  return (
    <div className="flex items-center" role="group" aria-label={label}>
      <button
        type="button"
        className={btn}
        onClick={onDecrement}
        disabled={minusDisabled}
        aria-label="Decrease quantity"
      >
        <MinusIcon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
      <span
        className={
          "text-center tabular-nums font-medium text-ink " +
          (compact ? "w-7 text-sm" : "w-10 text-base")
        }
        aria-live="polite"
      >
        {/* keying by value remounts the span so it re-plays the pop animation */}
        <span key={value} className="inline-block animate-pop">
          {value}
        </span>
      </span>
      <button
        type="button"
        className={btn}
        onClick={onIncrement}
        disabled={disabled}
        aria-label="Increase quantity"
      >
        <PlusIcon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
    </div>
  );
}
