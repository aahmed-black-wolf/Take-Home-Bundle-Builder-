import { formatPriceWithBilling } from "@/lib/format";

interface Props {
  price: number;
  compareAtPrice?: number;
  billing?: string;
  layout?: "stack" | "inline";
  tone?: "dark" | "brand";
  className?: string;
}

export function PriceTag({
  price,
  compareAtPrice,
  billing,
  layout = "stack",
  tone = "dark",
  className = "",
}: Props) {
  const showCompare = compareAtPrice != null && compareAtPrice > price;
  const isFree = price === 0;
  const activeText = isFree ? "FREE" : formatPriceWithBilling(price, billing);
  const activeColor = tone === "brand" || isFree ? "text-brand" : "text-ink";

  if (layout === "inline") {
    return (
      <div className={`flex items-baseline gap-1.5 ${className}`}>
        {showCompare && (
          <span className="text-sm text-ink-faint line-through">
            {formatPriceWithBilling(compareAtPrice!, billing)}
          </span>
        )}
        <span className={`text-sm font-semibold ${activeColor}`}>{activeText}</span>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-end leading-tight ${className}`}>
      {showCompare && (
        <span className="text-sm text-compare line-through">
          {formatPriceWithBilling(compareAtPrice!, billing)}
        </span>
      )}
      <span className={`text-lg font-semibold ${activeColor}`}>{activeText}</span>
    </div>
  );
}
