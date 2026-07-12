/**
 * Strategy untuk diskon denda perpustakaan per tier.
 */
export interface DiscountStrategy {
  readonly tierName: string;
  calculateDiscount(subtotal: number): number;
  pointMultiplier(): number;
}
