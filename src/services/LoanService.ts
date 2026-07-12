import { LoanRecord } from "../models/LoanRecord.js";
import { LoanRepository } from "../repositories/LoanRepository.js";
import { ItemRepository } from "../repositories/ItemRepository.js";
import { MemberRepository } from "../repositories/MemberRepository.js";
import { LoyaltyService } from "./LoyaltyService.js";
import { Book, Magazine } from "../models/Item.js";
import { MemberStats } from "../models/Member.js";
import { ValidationError } from "../errors/AppError.js";
import { PaymentStrategy } from "../interfaces/PaymentStrategy.js";

export class LoanService {
  private loanSequence: number = 1;

  constructor(
    private loanRepo: LoanRepository,
    private itemRepo: ItemRepository,
    private memberRepo: MemberRepository,
    private loyaltyService: LoyaltyService
  ) {}

  borrowItem(memberId: string, itemId: string, borrowDate: Date = new Date()): LoanRecord {
    const item = this.itemRepo.findById(itemId);

    if (item.getCategory() === "digital") {
      throw new ValidationError(`Item ini tidak dapat dipinjam. Buku digital dapat diakses langsung tanpa peminjaman.`);
    }

    const activeLoans = this.loanRepo.findByMember(memberId).filter(l => l.status === "active");
    if (activeLoans.length >= 3) {
      throw new ValidationError(`Tidak dapat meminjam, batas pinjam aktif (3 item) sudah tercapai.`);
    }

    if (item instanceof Book) {
      if (item.availableCopies <= 0) {
        throw new ValidationError(`Item tidak tersedia, stok habis.`);
      }
      this.itemRepo.update(item.itemId, { available_copies: item.availableCopies - 1 });
    } else if (item instanceof Magazine) {
      const allActiveLoans = this.loanRepo.findAllActive();
      const isBorrowed = allActiveLoans.some(l => l.itemId === itemId);
      if (isBorrowed) {
        throw new ValidationError(`Item tidak tersedia, stok habis.`);
      }
    }

    const allLoans = this.loanRepo.getAll();
    this.loanSequence = allLoans.length + 1;
    
    const loanId = `LN-${this.loanSequence.toString().padStart(4, "0")}`;
    this.loanSequence++;

    return this.loanRepo.create({
      id: loanId,
      memberId,
      itemId,
      borrowDate
    });
  }

  returnItem(
    memberId: string,
    itemId: string,
    paymentStrategy?: PaymentStrategy,
    pointsToRedeem: number = 0,
    dueDays: number = 7,
    ratePerDay: number = 1000
  ): LoanRecord & { fine: number, discountAmount: number, pointsEarned: number, pointsRedeemed: number, paymentMethod?: string, changeAmount?: number } {
    const loan = this.loanRepo.findActiveByItemAndMember(itemId, memberId);

    if (!loan) {
      throw new ValidationError(`Anggota ini tidak memiliki pinjaman aktif untuk item tersebut.`);
    }

    const returnDate = new Date();
    const timeDiff = returnDate.getTime() - loan.borrowDate.getTime();
    const daysDiff = Math.round(timeDiff / (1000 * 3600 * 24));

    let fine = 0;
    if (daysDiff > dueDays) {
      fine = (daysDiff - dueDays) * ratePerDay;
    }

    let discountAmount = 0;
    let finalPayable = fine;
    let pointsEarned = 0;
    let paymentMethod = undefined;
    let changeAmount = undefined;
    const member = this.memberRepo.findById(memberId);

    if (fine > 0) {
      // 1. Hitung diskon tier
      discountAmount = this.loyaltyService.calculateTierDiscount(member, fine);
      finalPayable -= discountAmount;

      // 2. Potong redeem poin
      if (pointsToRedeem > 0) {
        if (pointsToRedeem > member.points) {
          throw new ValidationError(`Poin tidak cukup. Poin Anda: ${member.points}`);
        }
        if (pointsToRedeem > finalPayable) {
          throw new ValidationError(`Poin yang diredeem melebihi total bayar (Rp ${finalPayable})`);
        }
        finalPayable -= pointsToRedeem;
      }

      // 3. Jika masih ada sisa tagihan, proses payment
      if (finalPayable > 0) {
        if (!paymentStrategy) {
          throw new ValidationError(`Item terlambat dikembalikan. Denda sebesar Rp ${finalPayable} harus dibayar.`);
        }
        const paymentResult = paymentStrategy.processPayment(finalPayable);
        if (!paymentResult.success) {
           throw new ValidationError(`Pembayaran denda gagal: ${paymentResult.message}`);
        }
        paymentMethod = paymentStrategy.methodName;
        changeAmount = paymentResult.changeAmount;
      } else {
        paymentMethod = "POINTS_ONLY";
      }

      // 4. Hitung poin yang didapat
      pointsEarned = this.loyaltyService.calculateEarnedPoints(member, finalPayable);

      // 5. Update data member
      this.loyaltyService.processSuccessfulPayment(member, finalPayable, pointsEarned, pointsToRedeem);
    }

    // Process Return
    const item = this.itemRepo.findById(itemId);
    if (item instanceof Book) {
      this.itemRepo.update(item.itemId, { available_copies: item.availableCopies + 1 });
    }

    this.loanRepo.updateReturn(loan.loanId, returnDate, fine, discountAmount, pointsEarned, pointsToRedeem, paymentMethod || null);
    
    return { ...loan, returnDate, status: "returned", fine, discountAmount, pointsEarned, pointsRedeemed: pointsToRedeem, paymentMethod, changeAmount };
  }

  getActiveLoans(): LoanRecord[] {
    return this.loanRepo.findAllActive();
  }

  getOverdueLoans(dueDays: number): LoanRecord[] {
    const currentDate = new Date();
    return this.getActiveLoans().filter((loan) => {
      const timeDiff = currentDate.getTime() - loan.borrowDate.getTime();
      const daysDiff = Math.round(timeDiff / (1000 * 3600 * 24));
      return daysDiff > dueDays;
    });
  }

  getMostBorrowedItems(topN: number): { itemId: string; title: string; borrowCount: number }[] {
    const counts = new Map<string, number>();
    const allLoans = this.loanRepo.getAll();
    for (const loan of allLoans) {
      const current = counts.get(loan.itemId) || 0;
      counts.set(loan.itemId, current + 1);
    }

    const result = [];
    for (const [itemId, count] of counts.entries()) {
      try {
        const item = this.itemRepo.findById(itemId);
        if (item && item.getCategory() !== "digital") {
          result.push({
            itemId,
            title: item.title,
            borrowCount: count,
          });
        }
      } catch {
         // ignore not found
      }
    }

    result.sort((a, b) => b.borrowCount - a.borrowCount);
    return result.slice(0, topN);
  }

  getMemberStats(memberId: string, memberName: string, dueDays: number = 7, ratePerDay: number = 1000): MemberStats {
    const memberLoans = this.loanRepo.findByMember(memberId);
    const activeLoans = memberLoans.filter((l) => l.status === "active");

    let totalFine = 0;
    const currentDate = new Date();
    for (const loan of activeLoans) {
      const timeDiff = currentDate.getTime() - loan.borrowDate.getTime();
      const daysDiff = Math.round(timeDiff / (1000 * 3600 * 24));
      if (daysDiff > dueDays) {
        totalFine += (daysDiff - dueDays) * ratePerDay;
      }
    }

    return {
      memberId,
      name: memberName,
      totalBorrowed: memberLoans.length,
      activeLoans: activeLoans.length,
      totalFine,
    };
  }
}
