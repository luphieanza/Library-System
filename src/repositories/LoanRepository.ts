import Database from "better-sqlite3";
import { LoanRecord } from "../models/LoanRecord.js";
import { DatabaseConnection } from "../database/connection.js";
import { DatabaseError } from "../errors/AppError.js";

export class LoanRepository {
  private db: Database.Database;

  constructor() {
    this.db = DatabaseConnection.getInstance();
  }

  findAllActive(): LoanRecord[] {
    const rows = this.db
      .prepare("SELECT * FROM loans WHERE status = 'active' ORDER BY borrow_date")
      .all() as any[];
    return rows.map(row => this.mapToLoan(row));
  }

  findByMember(memberId: string): LoanRecord[] {
    const rows = this.db
      .prepare("SELECT * FROM loans WHERE member_id = ? ORDER BY borrow_date DESC")
      .all(memberId) as any[];
    return rows.map(row => this.mapToLoan(row));
  }
  
  findActiveByItemAndMember(itemId: string, memberId: string): LoanRecord | undefined {
    const row = this.db
      .prepare("SELECT * FROM loans WHERE item_id = ? AND member_id = ? AND status = 'active'")
      .get(itemId, memberId) as any | undefined;
    
    return row ? this.mapToLoan(row) : undefined;
  }

  create(data: {
    id: string;
    memberId: string;
    itemId: string;
    borrowDate: Date;
  }): LoanRecord {
    try {
      this.db.prepare(
        `INSERT INTO loans (id, member_id, item_id, borrow_date) VALUES (?, ?, ?, ?)`
      ).run(data.id, data.memberId, data.itemId, data.borrowDate.toISOString());

      const row = this.db.prepare("SELECT * FROM loans WHERE id = ?").get(data.id) as any;
      return this.mapToLoan(row);
    } catch (err: any) {
      throw new DatabaseError("Gagal menyimpan data peminjaman", err);
    }
  }

  updateReturn(
    id: string, 
    returnDate: Date, 
    fine: number, 
    discountAmount: number = 0,
    pointsEarned: number = 0,
    pointsRedeemed: number = 0,
    paymentMethod: string | null = null
  ): void {
    try {
      this.db.prepare(
        `UPDATE loans SET status = 'returned', return_date = ?, fine = ?, discount_amount = ?, points_earned = ?, points_redeemed = ?, payment_method = ? WHERE id = ?`
      ).run(returnDate.toISOString(), fine, discountAmount, pointsEarned, pointsRedeemed, paymentMethod, id);
    } catch (err: any) {
      throw new DatabaseError(`Gagal update peminjaman ID ${id}`, err);
    }
  }

  getAll(): LoanRecord[] {
    const rows = this.db
      .prepare("SELECT * FROM loans ORDER BY borrow_date")
      .all() as any[];
    return rows.map(row => this.mapToLoan(row));
  }

  private mapToLoan(row: any): LoanRecord {
    return {
      loanId: row.id,
      memberId: row.member_id,
      itemId: row.item_id,
      borrowDate: new Date(row.borrow_date),
      returnDate: row.return_date ? new Date(row.return_date) : undefined,
      status: row.status,
      fine: row.fine,
      discountAmount: row.discount_amount,
      pointsEarned: row.points_earned,
      pointsRedeemed: row.points_redeemed,
      paymentMethod: row.payment_method
    };
  }
}
