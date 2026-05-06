export interface DiscountTier {
  /** Cart subtotal threshold to unlock this tier */
  price: number;
  /** Discount percent applied at this tier */
  percentOff: number;
  /** Short label shown under the milestone, e.g. "Flat 25% OFF on ₹699+" */
  title: string;
  /** Message shown when user is approaching this tier. Use `${amount}` placeholder. */
  before_message: string;
}

export const DISCOUNT_TIERS: DiscountTier[] = [
  {
    price: 699,
    percentOff: 25,
    title: "Flat 25% OFF on ₹699+",
    before_message: "Add ${amount} more to unlock 25% OFF",
  },
  {
    price: 1199,
    percentOff: 40,
    title: "Flat 40% OFF on ₹1199+",
    before_message: "Add ${amount} more to unlock 40% OFF",
  },
];

export const FINAL_MESSAGE =
  "🎉 You unlocked the maximum discount on your order!";

export function getActiveTier(subtotal: number): DiscountTier | null {
  let active: DiscountTier | null = null;
  for (const t of DISCOUNT_TIERS) {
    if (subtotal >= t.price) active = t;
  }
  return active;
}

export function getDiscount(subtotal: number): number {
  const tier = getActiveTier(subtotal);
  return tier ? Math.round((subtotal * tier.percentOff) / 100) : 0;
}

export function getNextTier(subtotal: number): DiscountTier | null {
  return DISCOUNT_TIERS.find((t) => subtotal < t.price) ?? null;
}
