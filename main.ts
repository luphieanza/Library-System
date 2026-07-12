import { DatabaseConnection } from "./src/database/connection.js";
import { ItemRepository } from "./src/repositories/ItemRepository.js";
import { MemberRepository } from "./src/repositories/MemberRepository.js";
import { LoanRepository } from "./src/repositories/LoanRepository.js";
import { ItemService } from "./src/services/ItemService.js";
import { MemberService } from "./src/services/MemberService.js";
import { LoanService } from "./src/services/LoanService.js";
import { AuthService } from "./src/services/AuthService.js";
import { PaymentFactory } from "./src/strategies/PaymentFactory.js";
import { ValidationError } from "./src/errors/AppError.js";

// ==================== INITIALIZE ====================
console.log("========== INITIALIZE ==========\n");
DatabaseConnection.initialize();

// Repositories
const itemRepo = new ItemRepository();
const memberRepo = new MemberRepository();
const loanRepo = new LoanRepository();

// Services (Dependency Injection)
const itemService = new ItemService(itemRepo);
const memberService = new MemberService(memberRepo);
const loanService = new LoanService(loanRepo, itemRepo);
const authService = new AuthService(memberRepo);

// ==================== SETUP DATA ====================
console.log("\n========== SETUP DATA ==========\n");
itemService.createItem({ id: "BK-001", type: "book", title: "Clean Code", year: 2008, author_or_issue: "Robert C. Martin", available_copies: 3 });
itemService.createItem({ id: "BK-002", type: "book", title: "The Pragmatic Programmer", year: 1999, author_or_issue: "David Thomas", available_copies: 1 });
itemService.createItem({ id: "MG-001", type: "magazine", title: "National Geographic", year: 2024, author_or_issue: "Edisi 202", publisher_or_url: "NGS" });
itemService.createItem({ id: "DG-001", type: "digital", title: "TypeScript Deep Dive", year: 2023, author_or_issue: "Basarat Ali", publisher_or_url: "https://basarat.gitbook.io/typescript" });

memberService.registerMember({ id: "MB-001", name: "Andi Saputra", email: "andi@students.udinus.ac.id", password: "password123" });
memberService.registerMember({ id: "MB-002", name: "Budi Santoso", email: "budi@students.udinus.ac.id", password: "password123" });
memberService.registerMember({ id: "MB-003", name: "Citra Dewi", email: "citra@students.udinus.ac.id", password: "password123" });

const summary = itemService.getCatalogSummary();
console.log(`\nKatalog: ${summary.total} item total`);

// ==================== TEST AUTH ====================
console.log("\n========== TEST AUTH ==========\n");
try {
  const user = authService.login("andi@students.udinus.ac.id", "password123");
  console.log(`Logged in as: ${user.name} (${user.email})`);
} catch (err) {
  console.log(`Login failed: ${(err as Error).message}`);
}

try {
  authService.login("andi@students.udinus.ac.id", "wrongpassword");
} catch (err) {
  if (err instanceof ValidationError) {
    console.log(`Login error (expected): ${err.message}`);
  }
}

// ==================== TEST PEMINJAMAN ====================
console.log("\n========== TEST PEMINJAMAN ==========\n");
const loggedInUser = authService.getCurrentMember();

if (loggedInUser) {
  const loan1 = loanService.borrowItem(loggedInUser.memberId, "BK-001");
  console.log(`${loan1.loanId} - ${loggedInUser.name} meminjam Clean Code`);
}

// Budi meminjam
const loan2 = loanService.borrowItem("MB-002", "BK-001");
console.log(`${loan2.loanId} - Budi meminjam Clean Code`);

// Citra meminjam dengan tanggal lampau (untuk test denda)
const customDate = new Date();
customDate.setDate(customDate.getDate() - 10); // Terlambat 3 hari (karena batas 7 hari)
const loan3 = loanService.borrowItem("MB-003", "MG-001", customDate);
console.log(`${loan3.loanId} - Citra meminjam National Geographic (Tanggal: ${customDate.toISOString()})`);

// ==================== TEST PENGEMBALIAN & DENDA (PAYMENT) ====================
console.log("\n========== TEST PENGEMBALIAN & DENDA ==========\n");

// Andi kembalikan buku tepat waktu (tanpa denda)
if (loggedInUser) {
  const ret1 = loanService.returnItem(loggedInUser.memberId, "BK-001");
  console.log(`Andi mengembalikan Clean Code. Denda: Rp ${ret1.fine}, Status: ${ret1.status}`);
}

// Citra kembalikan buku terlambat, harus bayar denda
try {
  console.log("--- Pengembalian Citra (Terlambat) ---");
  // Citra mencoba mengembalikan tanpa strategi pembayaran padahal ada denda
  loanService.returnItem("MB-003", "MG-001");
} catch (err) {
  console.log(`Error pengembalian (expected): ${(err as Error).message}`);
}

try {
  console.log("--- Citra Bayar Denda (Cash) ---");
  // Denda harusnya 3 hari x Rp 1000 = Rp 3000
  // Citra membayar dengan Rp 5000
  const strategy = PaymentFactory.create("CASH", { cashReceived: 5000 });
  const ret3 = loanService.returnItem("MB-003", "MG-001", strategy);
  console.log(`Pengembalian berhasil! Denda: Rp ${ret3.fine}, Metode: ${ret3.paymentMethod}, Kembalian: Rp ${ret3.changeAmount}`);
} catch (err) {
  console.log(`Error pembayaran denda: ${(err as Error).message}`);
}

// Budi terlambat juga 
const lateDate = new Date();
lateDate.setDate(lateDate.getDate() - 15);
loanService.borrowItem("MB-002", "BK-002", lateDate);

try {
  console.log("--- Budi Bayar Denda (QRIS) ---");
  const strategyQRIS = PaymentFactory.create("QRIS");
  const ret4 = loanService.returnItem("MB-002", "BK-002", strategyQRIS);
  console.log(`Pengembalian berhasil! Denda: Rp ${ret4.fine}, Metode: ${ret4.paymentMethod}`);
} catch (err) {
  console.log(`Error pembayaran denda: ${(err as Error).message}`);
}

// ==================== CLEANUP ====================
DatabaseConnection.close();
console.log("\n========== SEMUA TEST SELESAI ==========");
