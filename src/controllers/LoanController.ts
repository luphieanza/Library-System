import { LoanView } from "../views/LoanView.js";
import { BrowserAPI } from "../utils/BrowserAPI.js";
import { PaymentModal } from "../views/PaymentModal.js";
import { ReceiptView } from "../views/ReceiptView.js";

export class LoanController {
  private view: LoanView;
  private api: BrowserAPI;
  private paymentModal: PaymentModal;
  private receiptView: ReceiptView;

  constructor() {
    this.api = new BrowserAPI();
    this.paymentModal = new PaymentModal();
    this.receiptView = new ReceiptView();

    this.view = new LoanView(
      (data) => this.handleBorrow(data),
      (loan) => this.handleReturn(loan)
    );

    this.loadLoans();
  }

  private async loadLoans(): Promise<void> {
    const result = await this.api.loanGetAll();
    if (result.success && result.data) {
      this.view.renderLoans(result.data);
    }
  }

  private async handleBorrow(data: any): Promise<void> {
    try {
      const result = await this.api.borrowItem(data);
      
      if (result.success) {
        this.view.showSuccess(`Berhasil meminjam item!`);
        this.view.resetForm();
        await this.loadLoans(); 
      } else {
        this.view.showError("Gagal meminjam: " + result.error);
      }
    } catch (err) {
      this.view.showError("Komputer Putus Koneksi Server.");
    }
  }

  private async handleReturn(loan: any): Promise<void> {
    try {
      // Cek denda
      const borrowDate = new Date(loan.borrowDate);
      const currentDate = new Date();
      const diffTime = Math.abs(currentDate.getTime() - borrowDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      let fine = 0;
      if (diffDays > 7) {
        fine = (diffDays - 7) * 1000;
      }

      if (fine > 0) {
        // Fetch member points for modal
        const memberRes = await this.api.memberGet(loan.memberId);
        const memberPoints = memberRes.success ? memberRes.data.points : 0;

        // Tampilkan payment modal
        this.paymentModal.show(fine, loan.loanId, memberPoints, async (paymentMethod, pointsToRedeem, paymentData) => {
          await this.executeReturn(loan.memberId, loan.itemId, paymentMethod, paymentData, pointsToRedeem);
        });
      } else {
        // Langsung kembalikan tanpa denda
        await this.executeReturn(loan.memberId, loan.itemId);
      }
    } catch (err) {
      this.view.showError("Gagal cek pengembalian.");
    }
  }

  private async executeReturn(memberId: string, itemId: string, paymentMethod?: string, paymentData?: any, pointsToRedeem: number = 0): Promise<void> {
    try {
      const payload: any = { memberId, itemId, pointsToRedeem };
      if (paymentMethod) {
        payload.paymentMethod = paymentMethod;
        payload.paymentData = paymentData;
      }

      const result = await this.api.returnItem(payload);
      if (result.success) {
        this.receiptView.show(result.data);
        this.view.showSuccess("Item berhasil dikembalikan!");
        await this.loadLoans();
      } else {
        this.view.showError("Pengembalian gagal: " + result.error);
      }
    } catch (err) {
      this.view.showError("Error server pengembalian.");
    }
  }
}
