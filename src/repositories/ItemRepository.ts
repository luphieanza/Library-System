import Database from "better-sqlite3";
import { Item, Book, Magazine, DigitalBook } from "../models/Item.js";
import { DatabaseConnection } from "../database/connection.js";
import { NotFoundError, ValidationError, DatabaseError } from "../errors/AppError.js";

export class ItemRepository {
  private db: Database.Database;

  constructor() {
    this.db = DatabaseConnection.getInstance();
  }

  findAll(): Item[] {
    const rows = this.db
      .prepare("SELECT * FROM items WHERE is_active = 1 ORDER BY title")
      .all() as any[];
    return rows.map(row => this.mapToItem(row));
  }

  findById(id: string): Item {
    const row = this.db
      .prepare("SELECT * FROM items WHERE id = ?")
      .get(id) as any | undefined;
    
    if (!row) {
      throw new NotFoundError(`Item dengan ID ${id} tidak ditemukan`);
    }

    return this.mapToItem(row);
  }

  create(data: {
    id: string;
    type: "book" | "magazine" | "digital";
    title: string;
    year: number;
    author_or_issue?: string;
    publisher_or_url?: string;
    available_copies?: number;
  }): Item {
    try {
      this.db.prepare(
        `INSERT INTO items (id, type, title, year, author_or_issue, publisher_or_url, available_copies)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).run(
        data.id,
        data.type,
        data.title,
        data.year,
        data.author_or_issue ?? null,
        data.publisher_or_url ?? null,
        data.available_copies ?? 0
      );

      return this.findById(data.id);
    } catch (err: any) {
      if (err.code === "SQLITE_CONSTRAINT_PRIMARYKEY") {
        throw new ValidationError(`Item ID '${data.id}' sudah digunakan`);
      }
      throw new DatabaseError("Gagal menyimpan item", err);
    }
  }

  update(id: string, data: {
    title?: string;
    year?: number;
    author_or_issue?: string;
    publisher_or_url?: string;
    available_copies?: number;
  }): Item {
    this.findById(id);

    try {
      this.db.prepare(
        `UPDATE items SET
         title = COALESCE(?, title),
         year = COALESCE(?, year),
         author_or_issue = COALESCE(?, author_or_issue),
         publisher_or_url = COALESCE(?, publisher_or_url),
         available_copies = COALESCE(?, available_copies),
         updated_at = datetime('now')
         WHERE id = ?`
      ).run(
        data.title ?? null,
        data.year ?? null,
        data.author_or_issue ?? null,
        data.publisher_or_url ?? null,
        data.available_copies ?? null,
        id
      );

      return this.findById(id);
    } catch (err: any) {
      throw new DatabaseError(`Gagal update item ID ${id}`, err);
    }
  }

  delete(id: string): void {
    this.findById(id);

    this.db.prepare(
      "UPDATE items SET is_active = 0, updated_at = datetime('now') WHERE id = ?"
    ).run(id);
  }

  search(keyword: string, category?: string): Item[] {
    let query = `SELECT * FROM items WHERE is_active = 1 AND title LIKE ?`;
    const params: any[] = [`%${keyword}%`];

    if (category) {
      query += ` AND type = ?`;
      params.push(category);
    }
    
    query += ` ORDER BY title`;

    const rows = this.db.prepare(query).all(...params) as any[];
    return rows.map(row => this.mapToItem(row));
  }

  private mapToItem(row: any): Item {
    if (row.type === "book") {
      return new Book(
        row.id,
        row.title,
        row.year,
        row.author_or_issue,
        row.available_copies
      );
    } else if (row.type === "magazine") {
      return new Magazine(
        row.id,
        row.title,
        row.year,
        row.author_or_issue,
        row.publisher_or_url
      );
    } else {
      return new DigitalBook(
        row.id,
        row.title,
        row.year,
        row.author_or_issue,
        row.publisher_or_url
      );
    }
  }
}
