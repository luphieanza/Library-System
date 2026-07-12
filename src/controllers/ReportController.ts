import { ReportView } from "../views/ReportView.js";
import { BrowserAPI } from "../utils/BrowserAPI.js";

export class ReportController {
  private view: ReportView;
  private api: BrowserAPI;
  private currentLoans: any[] = [];

  constructor() {
    this.api = new BrowserAPI();
    this.view = new ReportView(
      (start, end) => this.handleFilter(start, end),
      () => this.handleExport()
    );

    // Load default
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    this.handleFilter(
      firstDay.toISOString().slice(0, 10),
      today.toISOString().slice(0, 10)
    );
  }

  private async handleFilter(startDate: string, endDate: string): void {
    try {
      const result = await this.api.getFinesReport(startDate, endDate);
      if (result.success && result.data) {
        this.currentLoans = result.data;
        this.view.renderReport(this.currentLoans);
      } else {
        console.error("Failed to load reports");
      }
    } catch (err) {
      console.error("Filter error:", err);
    }
  }

  private handleExport(): void {
    if (this.currentLoans.length === 0) {
      alert("Tidak ada data untuk di-export");
      return;
    }

    const finedLoans = this.currentLoans.filter(l => l.fine && l.fine > 0);

    // Generate CSV
    let csv = "Loan ID,Member ID,Item ID,Tgl Pinjam,Tgl Kembali,Metode,Denda\n";
    finedLoans.forEach(t => {
      csv += `${t.loanId},${t.memberId},${t.itemId},${new Date(t.borrowDate).toISOString().slice(0,10)},${t.returnDate ? new Date(t.returnDate).toISOString().slice(0,10) : '-'},${t.paymentMethod},${t.fine}\n`;
    });

    // Trigger download
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `fines-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }
}
