export type LoanRecord = {
  loanId: string;
  memberId: string;
  itemId: string;
  borrowDate: Date;
  returnDate?: Date;
  status: "active" | "returned";
  fine?: number;
  discountAmount?: number;
  pointsEarned?: number;
  pointsRedeemed?: number;
  paymentMethod?: string;
};
