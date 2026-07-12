export class DashboardView {
  renderMetrics(data: {
    totalItems: number;
    activeLoans: number;
    overdueLoans: number;
  }): void {
    const totalItemsEl = document.querySelector("#total-items");
    const activeLoansEl = document.querySelector("#active-loans");
    const overdueLoansEl = document.querySelector("#overdue-loans");

    if (totalItemsEl) totalItemsEl.textContent = String(data.totalItems);
    if (activeLoansEl) activeLoansEl.textContent = String(data.activeLoans);
    if (overdueLoansEl) overdueLoansEl.textContent = String(data.overdueLoans);
  }

  renderLowStockTable(items: any[]): void {
    const tableBody = document.querySelector("#low-stock-table");
    if (!tableBody) return;

    if (items.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="3" style="text-align: center;">Semua stok aman</td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = items.map(item => `
      <tr>
        <td><code>${this.escapeHtml(item.id)}</code></td>
        <td>${this.escapeHtml(item.title)}</td>
        <td><mark>${item.available_copies}</mark></td>
      </tr>
    `).join("");
  }

  private escapeHtml(text: string): string {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}
