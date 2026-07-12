export type PaymentResult = {
  success: boolean;
  message?: string;
  transactionCode: string;
  changeAmount?: number;
};

export interface PaymentStrategy {
  methodName: string;
  processPayment(amount: number): PaymentResult;
}
