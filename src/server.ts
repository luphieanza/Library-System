import express from 'express';
import cors from 'cors';
import { DatabaseConnection } from './database/connection.js';
import { ItemRepository } from './repositories/ItemRepository.js';
import { MemberRepository } from './repositories/MemberRepository.js';
import { LoanRepository } from './repositories/LoanRepository.js';
import { ItemService } from './services/ItemService.js';
import { LoanService } from './services/LoanService.js';
import { MemberService } from './services/MemberService.js';
import { LoyaltyService } from './services/LoyaltyService.js';
import { PaymentFactory } from './strategies/PaymentFactory.js';
import { AppError, NotFoundError, ValidationError } from './errors/AppError.js';

const app = express();
app.use(cors());
app.use(express.json());

// Inisialisasi Database
DatabaseConnection.initialize();

// Setup Dependency Injection
const itemRepo = new ItemRepository();
const memberRepo = new MemberRepository();
const loanRepo = new LoanRepository();

const loyaltyService = new LoyaltyService(memberRepo);
const itemService = new ItemService(itemRepo);
const memberService = new MemberService(memberRepo);
const loanService = new LoanService(loanRepo, itemRepo, memberRepo, loyaltyService);

// ======= ENDPOINT ROUTES =======

// API untuk mendapatkan seluruh item
app.get("/api/items", (req, res) => {
  try {
    const result = itemService.getAllItems();
    return res.json({ success: true, data: result });
  } catch (error) {
    return res.status(500).json({ success: false, error: String(error) });
  }
});

// API untuk menyimpan item baru
app.post("/api/items", (req, res) => {
  try {
    const result = itemService.createItem(req.body);
    return res.status(201).json({ success: true, data: result });
  } catch (error) {
    return res.status(400).json({ success: false, error: String(error) });
  }
});

// API Member (Top Customers & Register)
app.get("/api/members", (req, res) => {
  try {
    const members = memberRepo.findAll();
    // Gunakan collection operations: sort, slice, map
    const topCustomers = members
      .sort((a, b) => b.totalSpending - a.totalSpending)
      .slice(0, 10)
      .map(m => ({
        id: m.id,
        name: m.name,
        phone: m.phone,
        tier: m.tier.tierName,
        points: m.points,
        totalSpending: m.totalSpending
      }));
    return res.json({ success: true, data: topCustomers });
  } catch (error) {
    return res.status(500).json({ success: false, error: String(error) });
  }
});

app.get("/api/members/:id", (req, res) => {
  try {
    const member = memberRepo.findById(req.params.id);
    return res.json({ success: true, data: { id: member.id, name: member.name, points: member.points, tier: member.tier.tierName } });
  } catch (error) {
    return res.status(404).json({ success: false, error: String(error) });
  }
});

app.post("/api/members", (req, res) => {
  try {
    const result = memberRepo.create(req.body);
    return res.status(201).json({ success: true, data: result });
  } catch (error) {
    return res.status(400).json({ success: false, error: (error as Error).message });
  }
});

// API Dashboard (Tugas Take Home)
app.get("/api/reports/dashboard", (req, res) => {
  try {
    const allItems = itemService.getAllItems();
    
    // Akses database langsung (sebagai simulasi Report Service)
    // Dalam production, sebaiknya Logic Query ini ada di DashboardService/Repository
    const db = (DatabaseConnection as any).instance;
    if (!db) throw new Error("DB not initialized");
    
    const activeLoansQuery = db.prepare("SELECT COUNT(*) as count FROM loans WHERE status = 'active'").get() as {count: number};
    const overdueLoansQuery = db.prepare("SELECT COUNT(*) as count FROM loans WHERE status = 'active' AND borrowDate < datetime('now', '-7 days')").get() as {count: number};
    
    const lowStockItems = allItems.filter(item => item.available_copies !== undefined && item.available_copies < 3);

    return res.json({
      success: true,
      data: {
        totalItems: allItems.length,
        activeLoans: activeLoansQuery.count,
        overdueLoans: overdueLoansQuery.count,
        lowStockItems: lowStockItems
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: String(error) });
  }
});

// API Get All Loans
app.get("/api/loans", (req, res) => {
  try {
    const db = (DatabaseConnection as any).instance;
    if (!db) throw new Error("DB not initialized");
    
    const loans = db.prepare("SELECT * FROM loans ORDER BY borrowDate DESC").all();
    return res.json({ success: true, data: loans });
  } catch (error) {
    return res.status(500).json({ success: false, error: String(error) });
  }
});

// API Get Fines Report
app.get("/api/reports/fines", (req, res) => {
  try {
    const { start, end } = req.query;
    const db = (DatabaseConnection as any).instance;
    if (!db) throw new Error("DB not initialized");

    let query = "SELECT * FROM loans WHERE returnDate IS NOT NULL AND fine > 0";
    const params: any[] = [];

    if (start && end) {
      query += " AND date(returnDate) >= date(?) AND date(returnDate) <= date(?)";
      params.push(start, end);
    }
    
    query += " ORDER BY returnDate DESC";

    const loans = db.prepare(query).all(...params);
    return res.json({ success: true, data: loans });
  } catch (error) {
    return res.status(500).json({ success: false, error: String(error) });
  }
});

// API Borrow (Tugas Take Home)
app.post("/api/loans/borrow", (req, res) => {
  try {
    const { memberId, itemId } = req.body;
    const loan = loanService.borrowItem(memberId, itemId);
    return res.json({ success: true, data: loan });
  } catch (error) {
    return res.status(400).json({ success: false, error: (error as Error).message });
  }
});

// API Return (Tugas Take Home)
app.post("/api/loans/return", (req, res) => {
  try {
    const { memberId, itemId, paymentMethod, paymentData, pointsToRedeem } = req.body;
    
    let strategy = undefined;
    if (paymentMethod && paymentMethod !== "POINTS_ONLY") {
      strategy = PaymentFactory.create(paymentMethod, paymentData);
    }
    
    const redeemAmount = Number(pointsToRedeem) || 0;
    const result = loanService.returnItem(memberId, itemId, strategy, redeemAmount);
    return res.json({ success: true, data: result });
  } catch (error) {
    return res.status(400).json({ success: false, error: (error as Error).message });
  }
});

// START SERVER
app.listen(3000, () => {
  console.log("Library Server API Backend nyala kencang di http://localhost:3000!");
});
