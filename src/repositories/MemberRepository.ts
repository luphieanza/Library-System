import Database from "better-sqlite3";
import { Member } from "../models/Member.js";
import { DatabaseConnection } from "../database/connection.js";
import { NotFoundError, ValidationError, DatabaseError } from "../errors/AppError.js";
import { RegularDiscount, GoldDiscount, VIPDiscount } from "../strategies/TierDiscounts.js";
import { DiscountStrategy } from "../strategies/DiscountStrategy.js";

export class MemberRepository {
  private db: Database.Database;

  constructor() {
    this.db = DatabaseConnection.getInstance();
  }

  findAll(): Member[] {
    const rows = this.db
      .prepare("SELECT * FROM members WHERE is_active = 1 ORDER BY total_spending DESC")
      .all() as any[];
    return rows.map(row => this.mapToMember(row));
  }

  findById(id: string): Member {
    const row = this.db
      .prepare("SELECT * FROM members WHERE id = ? AND is_active = 1")
      .get(id) as any | undefined;
    
    if (!row) {
      throw new NotFoundError(`Member dengan ID ${id} tidak ditemukan`);
    }

    return this.mapToMember(row);
  }

  findByPhone(phone: string): Member | undefined {
    const row = this.db
      .prepare("SELECT * FROM members WHERE phone = ? AND is_active = 1")
      .get(phone) as any | undefined;
      
    return row ? this.mapToMember(row) : undefined;
  }

  create(data: {
    id: string;
    name: string;
    phone: string;
    email?: string;
    password?: string;
  }): Member {
    try {
      this.db.prepare(
        `INSERT INTO members (id, name, phone, email, password) VALUES (?, ?, ?, ?, ?)`
      ).run(data.id, data.name, data.phone, data.email ? data.email.toLowerCase() : null, data.password ?? null);

      return this.findById(data.id);
    } catch (err: any) {
      if (err.code === "SQLITE_CONSTRAINT_PRIMARYKEY") {
        throw new ValidationError(`Member ID '${data.id}' sudah terdaftar`);
      }
      if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
        throw new ValidationError(`Nomor HP atau Email sudah terdaftar`);
      }
      throw new DatabaseError("Gagal menyimpan member", err);
    }
  }

  update(id: string, data: Partial<{ tier: string, points: number, totalSpending: number }>): void {
    try {
      const setClause: string[] = [];
      const values: any[] = [];

      if (data.tier !== undefined) {
        setClause.push("tier = ?");
        values.push(data.tier);
      }
      if (data.points !== undefined) {
        setClause.push("points = ?");
        values.push(data.points);
      }
      if (data.totalSpending !== undefined) {
        setClause.push("total_spending = ?");
        values.push(data.totalSpending);
      }

      if (setClause.length === 0) return;

      values.push(id);
      this.db.prepare(
        `UPDATE members SET ${setClause.join(", ")} WHERE id = ?`
      ).run(...values);
    } catch (err: any) {
      throw new DatabaseError(`Gagal update member ID ${id}`, err);
    }
  }

  private mapToMember(row: any): Member {
    let tierStrategy: DiscountStrategy;
    if (row.tier === "VIP") tierStrategy = new VIPDiscount();
    else if (row.tier === "GOLD") tierStrategy = new GoldDiscount();
    else tierStrategy = new RegularDiscount();

    return new Member(
      row.id,
      row.name,
      row.phone,
      row.email,
      row.password,
      tierStrategy,
      row.points,
      row.total_spending,
      new Date(row.created_at)
    );
  }
}
