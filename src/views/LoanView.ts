export class LoanView {
  private tableBody: HTMLTableSectionElement;
  private form: HTMLFormElement;
  private messageDiv: HTMLElement;

  private onBorrow: (data: any) => void;
  private onReturn: (loan: any) => void;

  constructor(
    onBorrow: (data: any) => void,
    onReturn: (loan: any) => void
  ) {
    this.onBorrow = onBorrow;
    this.onReturn = onReturn;

    this.tableBody = document.querySelector("#loan-table-body") as HTMLTableSectionElement;
    this.form = document.querySelector("#loan-form") as HTMLFormElement;
    this.messageDiv = document.querySelector("#loan-message") as HTMLElement;

    this.form.addEventListener("submit", (e) => this.handleSubmit(e));
  }

  renderLoans(loans: any[]): void {
    if (loans.length === 0) {
      this.tableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center;">Tidak ada pinjaman</td>
        </tr>
      `;
      return;
    }

    this.tableBody.innerHTML = loans.map(loan => `
      <tr>
        <td><code>${this.escapeHtml(loan.loanId)}</code></td>
        <td>${this.escapeHtml(loan.memberId)}</td>
        <td>${this.escapeHtml(loan.itemId)}</td>
        <td>${new Date(loan.borrowDate).toLocaleDateString("id-ID")}</td>
        <td>${loan.status === 'active' ? '<mark>Aktif</mark>' : 'Dikembalikan'}</td>
        <td>
          ${loan.status === 'active' 
            ? `<button class="btn-return outline" data-id="${loan.loanId}" data-member="${loan.memberId}" data-item="${loan.itemId}" style="padding: 0.2rem 0.5rem; font-size: 0.8rem;">Kembalikan</button>` 
            : ''}
        </td>
      </tr>
    `).join("");

    this.bindRowEvents(loans);
  }

  showSuccess(message: string): void {
    this.messageDiv.textContent = message;
    this.messageDiv.style.display = "block";
    this.messageDiv.className = ""; 
    this.messageDiv.setAttribute("role", "alert");

    setTimeout(() => {
      this.messageDiv.style.display = "none";
    }, 3000);
  }

  showError(message: string): void {
    this.messageDiv.textContent = message;
    this.messageDiv.style.display = "block";
    this.messageDiv.style.color = "var(--pico-color-red-500, red)";

    setTimeout(() => {
      this.messageDiv.style.display = "none";
      this.messageDiv.style.color = "";
    }, 5000);
  }

  resetForm(): void {
    this.form.reset();
  }

  private handleSubmit(e: Event): void {
    e.preventDefault();
    const formData = new FormData(this.form);
    
    this.onBorrow({
      memberId: formData.get("memberId") as string,
      itemId: formData.get("itemId") as string,
    });
  }

  private bindRowEvents(loans: any[]): void {
    this.tableBody.querySelectorAll(".btn-return").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = (e.target as HTMLElement).dataset.id;
        const loan = loans.find(l => l.loanId === id);
        this.onReturn(loan);
      });
    });
  }

  private escapeHtml(text: string): string {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}
