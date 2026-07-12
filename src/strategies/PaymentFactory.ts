import { PaymentStrategy, PaymentResult } from "../interfaces/PaymentStrategy.js";

export class CashPayment implements PaymentStrategy {
  methodName = "CASH";
  constructor(private cashReceived: number) { }

  processPayment(amount: number): PaymentResult {
    if (this.cashReceived < amount) {
      return {
        success: false,
        message: `Uang tunai tidak cukup. Dibutuhkan: Rp ${amount}, Diterima: Rp ${this.cashReceived}`,
        transactionCode: "",
      };
    }

    return {
      success: true,
      transactionCode: `CASH-${Date.now()}`,
      changeAmount: this.cashReceived - amount,
    };
  }
}

export class QRISPayment implements PaymentStrategy {
  methodName = "QRIS";

  processPayment(amount: number): PaymentResult {
    // Simulasi verifikasi QRIS yang selalu berhasil (mock)
    return {
      success: true,
      transactionCode: `QRIS-${Date.now()}`,
      changeAmount: 0,
    };
  }
}

export class TransferPayment implements PaymentStrategy {
  methodName = "TRANSFER";
  constructor(private bankName: string) { }

  processPayment(amount: number): PaymentResult {
    // Simulasi verifikasi Transfer (mock)
    return {
      success: true,
      transactionCode: `TRF-${this.bankName}-${Date.now()}`,
      changeAmount: 0,
    };
  }
}

export class PaymentFactory {
  static create(method: string, options?: any): PaymentStrategy {
    switch (method.toUpperCase()) {
      case "CASH":
        if (!options || typeof options.cashReceived !== 'number') {
          throw new Error("Cash payment requires 'cashReceived' option");
        }
        return new CashPayment(options.cashReceived);
      case "QRIS":
        return new QRISPayment();
      case "TRANSFER":
        if (!options || !options.bankName) {
          throw new Error("Transfer payment requires 'bankName' option");
        }
        return new TransferPayment(options.bankName);
      default:
        throw new Error(`Metode pembayaran ${method} tidak didukung`);
    }
  }
}
