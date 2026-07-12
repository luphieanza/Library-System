import { BaseModel } from "./BaseModel.js";
import { DiscountStrategy } from "../strategies/DiscountStrategy.js";
import { RegularDiscount } from "../strategies/TierDiscounts.js";
import { ValidationError } from "../errors/AppError.js";

export class Member extends BaseModel {
  private _name: string;
  private _phone: string;
  private _email?: string;
  private _password?: string;
  private _tier: DiscountStrategy;
  private _points: number;
  private _totalSpending: number;

  constructor(
    id: string,
    name: string,
    phone: string,
    email?: string,
    password?: string,
    tier: DiscountStrategy = new RegularDiscount(),
    points: number = 0,
    totalSpending: number = 0,
    createdAt: Date = new Date()
  ) {
    super(id, createdAt);
    
    // Encapsulation Validations
    if (name.length < 3) {
      throw new ValidationError("Name must be at least 3 characters");
    }
    if (!/^\d{10,13}$/.test(phone)) {
      throw new ValidationError("Phone must be 10-13 digits number");
    }
    if (email && !email.includes('@')) {
      throw new ValidationError("Email must contain @");
    }

    this._name = name;
    this._phone = phone;
    this._email = email;
    this._password = password;
    this._tier = tier;
    this._points = points;
    this._totalSpending = totalSpending;
  }

  // Getters
  get name() { return this._name; }
  get phone() { return this._phone; }
  get email() { return this._email; }
  get password() { return this._password; }
  get tier() { return this._tier; }
  get points() { return this._points; }
  get totalSpending() { return this._totalSpending; }

  // Setters & Actions
  set email(value: string | undefined) {
    if (value && !value.includes('@')) throw new ValidationError("Email must contain @");
    this._email = value;
  }

  set phone(value: string) {
    if (!/^\d{10,13}$/.test(value)) throw new ValidationError("Phone must be 10-13 digits number");
    this._phone = value;
  }

  set name(value: string) {
    if (value.length < 3) throw new ValidationError("Name must be at least 3 characters");
    this._name = value;
  }

  set tier(strategy: DiscountStrategy) {
    this._tier = strategy;
  }

  addPoints(points: number): void {
    if (points > 0) this._points += points;
  }

  redeemPoints(pointsToRedeem: number): void {
    if (pointsToRedeem > this._points) {
      throw new ValidationError("Saldo poin tidak mencukupi");
    }
    this._points -= pointsToRedeem;
  }

  addSpending(amount: number): void {
    if (amount > 0) this._totalSpending += amount;
  }
}

export type MemberStats = {
  memberId: string;
  name: string;
  totalBorrowed: number;
  activeLoans: number;
  totalFine: number;
};
