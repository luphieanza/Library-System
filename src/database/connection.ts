import Database from "better-sqlite3";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

export class DatabaseConnection {
  private static instance: Database.Database | null = null;

  private constructor() {}

  static getInstance(dbPath: string = "library.db"): Database.Database {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new Database(dbPath);
      DatabaseConnection.instance.pragma("journal_mode = WAL");
      DatabaseConnection.instance.pragma("foreign_keys = ON");
      console.log(`[DB] Connected to ${dbPath}`);
    }
    return DatabaseConnection.instance;
  }

  static initialize(dbPath: string = "library.db"): void {
    const db = DatabaseConnection.getInstance(dbPath);

    const __dirname = dirname(fileURLToPath(import.meta.url));
    const schemaSQL = readFileSync(join(__dirname, "schema.sql"), "utf-8");
    const seedSQL = readFileSync(join(__dirname, "seed.sql"), "utf-8");

    db.exec(schemaSQL);
    db.exec(seedSQL);
    console.log("[DB] Schema created and data seeded");
  }

  static close(): void {
    if (DatabaseConnection.instance) {
      DatabaseConnection.instance.close();
      DatabaseConnection.instance = null;
      console.log("[DB] Connection closed");
    }
  }
}
