export class ReportView {
  private tableBody: HTMLTableSectionElement;
  private totalRevenueEl: HTMLElement;
  private trxCountEl: HTMLElement;
  
  private exportBtn: HTMLButtonElement;
  private filterBtn: HTMLButtonElement;
  private startDateInput: HTMLInputElement;
  private endDateInput: HTMLInputElement;

  private onFilter: (startDate: string, endDate: string) => void;
  private onExport: () => void;

  constructor(
    onFilter: (startDate: string, endDate: string) => void,
    onExport: () => void
  ) {
    this.onFilter = onFilter;
    this.onExport = onExport;

    this.tableBody = document.querySelector("#report-table-body")!;
    this.totalRevenueEl = document.querySelector("#report-total-revenue")!;
    this.trxCountEl = document.querySelector("#report-trx-count")!;
    
    this.exportBtn = document.querySelector("#btn-export-csv")! as HTMLButtonElement;
    this.filterBtn = document.querySelector("#btn-filter-report")! as HTMLButtonElement;
    
    this.startDateInput = document.querySelector("#report-start-date")! as HTMLInputElement;
    this.endDateInput = document.querySelector("#report-end-date")! as HTMLInputElement;

    // Set default dates (this month)
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

    this.startDateInput.value = firstDay.toISOString().slice(0, 10);
    this.endDateInput.value = today.toISOString().slice(0, 10);

    // Events
    this.filterBtn.addEventListener("click", () => {
      this.onFilter(this.startDateInput.value, this.endDateInput.value);
    });

    this.exportBtn.addEventListener("click", () => this.onExport());
  }

  renderReport(loans: any[]): void {
    const finedLoans = loans.filter(l => l.fine && l.fine > 0);
    
    // Summary
    const totalRevenue = finedLoans.reduce((sum, l) => sum + l.fine, 0);
    this.totalRevenueEl.textContent = `Rp ${totalRevenue.toLocaleString("id-ID")}`;
    this.trxCountEl.textContent = String(finedLoans.length);

    // Transaction table
    if (finedLoans.length === 0) {
      this.tableBody.innerHTML = `
        <tr><td colspan="7" style="text-align: center;">Tidak ada pengembalian berdenda</td></tr>
      `;
      return;
    }

    this.tableBody.innerHTML = finedLoans.map(t => `
      <tr>
        <td><code>${t.loanId}</code></td>
        <td>${t.memberId}</td>
        <td>${t.itemId}</td>
        <td>${new Date(t.borrowDate).toLocaleDateString("id-ID")}</td>
        <td>${t.returnDate ? new Date(t.returnDate).toLocaleDateString("id-ID") : '-'}</td>
        <td>${t.paymentMethod || '-'}</td>
        <td>Rp ${t.fine.toLocaleString("id-ID")}</td>
      </tr>
    `).join("");
  }
}
