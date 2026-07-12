-- Drop tables jika sudah ada (untuk reset)
DROP TABLE IF EXISTS loans;
DROP TABLE IF EXISTS items;
DROP TABLE IF EXISTS members;

-- Members table
CREATE TABLE members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  email TEXT,
  password TEXT,
  tier TEXT DEFAULT 'REGULAR',
  points INTEGER DEFAULT 0,
  total_spending REAL DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Items table
CREATE TABLE items (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK(type IN ('book', 'magazine', 'digital')),
  title TEXT NOT NULL,
  year INTEGER NOT NULL,
  author_or_issue TEXT,
  publisher_or_url TEXT,
  available_copies INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Loans table
CREATE TABLE loans (
  id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  borrow_date TEXT NOT NULL,
  return_date TEXT,
  status TEXT DEFAULT 'active' CHECK(status IN ('active', 'returned')),
  fine REAL DEFAULT 0,
  discount_amount REAL DEFAULT 0,
  points_earned INTEGER DEFAULT 0,
  points_redeemed INTEGER DEFAULT 0,
  payment_method TEXT,
  FOREIGN KEY (member_id) REFERENCES members(id),
  FOREIGN KEY (item_id) REFERENCES items(id)
);
