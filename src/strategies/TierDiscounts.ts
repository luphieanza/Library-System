import { DiscountStrategy } from "./DiscountStrategy.js";

export class RegularDiscount implements DiscountStrategy {
  readonly tierName = "REGULAR";
  
  calculateDiscount(subtotal: number): number {
    return 0; // 0%
  }
  
  pointMultiplier(): number {
    return 1;
  }
}

export class GoldDiscount implements DiscountStrategy {
  readonly tierName = "GOLD";
  
  calculateDiscount(subtotal: number): number {
    return subtotal * 0.05; // 5%
  }
  
  pointMultiplier(): number {
    return 1.5;
  }
}

export class VIPDiscount implements DiscountStrategy {
  readonly tierName = "VIP";
  
  calculateDiscount(subtotal: number): number {
    return subtotal * 0.10; // 10%
  }
  
  pointMultiplier(): number {
    return 2;
  }
}
