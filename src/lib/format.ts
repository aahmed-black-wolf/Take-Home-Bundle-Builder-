export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}

/** "$9.99/mo" for subscriptions, "$27.98" for one-time items. */
export function formatPriceWithBilling(value: number, billing?: string): string {
  const base = formatPrice(value);
  return billing ? `${base}/${billing}` : base;
}
