import { Member } from "../models/Member.js";
import { MemberRepository } from "../repositories/MemberRepository.js";
import { RegularDiscount, GoldDiscount, VIPDiscount } from "../strategies/TierDiscounts.js";

export class LoyaltyService {
  constructor(private memberRepo: MemberRepository) {}

  /**
   * Hitung diskon berdasarkan tier member dari subtotal denda.
   * Return: amount potongan diskon dalam Rupiah
   */
  calculateTierDiscount(member: Member, fineSubtotal: number): number {
    return member.tier.calculateDiscount(fineSubtotal);
  }

  /**
   * Hitung poin yang didapatkan dari transaksi.
   */
  calculateEarnedPoints(member: Member, finalPaidAmount: number): number {
    if (finalPaidAmount <= 0) return 0;
    const basePoints = Math.floor(finalPaidAmount / 1000);
    return Math.floor(basePoints * member.tier.pointMultiplier());
  }

  /**
   * Cek apakah member berhak naik tier, jika ya lakukan upgrade.
   */
  checkAndUpgradeTier(member: Member): void {
    const currentTier = member.tier.tierName;
    const spending = member.totalSpending;

    let newTierName = currentTier;
    if (spending >= 50000) {
      newTierName = "VIP";
    } else if (spending >= 10000) {
      newTierName = "GOLD";
    }

    if (newTierName !== currentTier) {
      if (newTierName === "VIP") member.tier = new VIPDiscount();
      else if (newTierName === "GOLD") member.tier = new GoldDiscount();
      
      this.memberRepo.update(member.id, { tier: newTierName });
      console.log(`Member ${member.name} upgraded to ${newTierName}!`);
    }
  }

  /**
   * Dipanggil ketika member selesai membayar denda.
   */
  processSuccessfulPayment(member: Member, finalPaidAmount: number, pointsEarned: number, pointsRedeemed: number): void {
    if (pointsRedeemed > 0) {
      member.redeemPoints(pointsRedeemed);
    }
    
    if (pointsEarned > 0) {
      member.addPoints(pointsEarned);
    }

    if (finalPaidAmount > 0) {
      member.addSpending(finalPaidAmount);
    }

    // Save changes
    this.memberRepo.update(member.id, {
      points: member.points,
      totalSpending: member.totalSpending
    });

    // Check upgrade
    this.checkAndUpgradeTier(member);
  }
}
