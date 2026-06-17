export type StepIconName = "camera" | "shield" | "sensor" | "grid";

export interface Variant {
  id: string;
  label: string;
  swatch?: string;
  /** Seed quantity used when the app first loads (to match the design). */
  initialQuantity?: number;
}

export interface Product {
  id: string;
  title: string;
  /** Optional trailing word rendered in the brand color (e.g. plan "Unlimited"). */
  highlightedTitle?: string;
  description: string;
  image?: string;
  icon?: StepIconName;
  badge?: string;
  learnMoreUrl?: string;
  price: number;
  compareAtPrice?: number;
  /** "mo" for subscription plans; undefined for one-time hardware. */
  billing?: string;
  /** Hub-style item the shopper cannot remove; its stepper is locked. */
  required?: boolean;
  /** Seed quantity for products without variants. */
  initialQuantity?: number;
  /** Marks the plan chosen by default. */
  initialSelected?: boolean;
  variants: Variant[];
}

export type SelectionType = "quantity" | "single";

export interface Step {
  id: string;
  index: number;
  total: number;
  title: string;
  icon: StepIconName;
  category: string;
  selectionType: SelectionType;
  nextLabel: string | null;
  products: Product[];
}

export interface Catalog {
  currency: string;
  steps: Step[];
}

/** A resolved line in the review panel. */
export interface ReviewLine {
  key: string;
  productId: string;
  variantId: string;
  category: string;
  title: string;
  variantLabel?: string;
  image?: string;
  icon?: StepIconName;
  unitPrice: number;
  compareAtPrice?: number;
  quantity: number;
  lineTotal: number;
  billing?: string;
  required?: boolean;
  /** Plans are chosen, not counted: render them without a quantity stepper. */
  showStepper: boolean;
}

export interface ReviewGroup {
  category: string;
  lines: ReviewLine[];
}

export interface Totals {
  subtotal: number;
  compareTotal: number;
  savings: number;
  financingPerMonth: number;
}
