export class MemberView {
  private tableBody: HTMLTableSectionElement;
  private form: HTMLFormElement;
  private messageDiv: HTMLElement;

  private onRegister: (data: any) => void;

  constructor(onRegister: (data: any) => void) {
    this.onRegister = onRegister;

    this.tableBody = document.querySelector("#member-table-body") as HTMLTableSectionElement;
    this.form = document.querySelector("#member-form") as HTMLFormElement;
    this.messageDiv = document.querySelector("#member-message") as HTMLElement;

    this.form.addEventListener("submit", (e) => this.handleSubmit(e));
  }

  renderTopMembers(members: any[]): void {
    if (members.length === 0) {
      this.tableBody.innerHTML = `
        <tr><td colspan="6" style="text-align: center;">Belum ada member</td></tr>
      `;
      return;
    }

    this.tableBody.innerHTML = members.map((m, index) => {
      let tierBadge = m.tier;
      if (m.tier === "VIP") tierBadge = `<mark style="background-color: gold; color: black; padding: 2px 5px; border-radius: 4px;">VIP</mark>`;
      else if (m.tier === "GOLD") tierBadge = `<mark style="background-color: yellow; color: black; padding: 2px 5px; border-radius: 4px;">GOLD</mark>`;

      return `
      <tr>
        <td>#${index + 1}</td>
        <td><strong>${this.escapeHtml(m.name)}</strong><br><small>${this.escapeHtml(m.id)}</small></td>
        <td>${this.escapeHtml(m.phone)}</td>
        <td>${tierBadge}</td>
        <td>Rp ${m.totalSpending.toLocaleString("id-ID")}</td>
        <td>${m.points} pts</td>
      </tr>
    `}).join("");
  }

  showSuccess(message: string): void {
    this.messageDiv.textContent = message;
    this.messageDiv.style.display = "block";
    this.messageDiv.style.color = "green";

    setTimeout(() => {
      this.messageDiv.style.display = "none";
    }, 3000);
  }

  showError(message: string): void {
    this.messageDiv.textContent = message;
    this.messageDiv.style.display = "block";
    this.messageDiv.style.color = "red";

    setTimeout(() => {
      this.messageDiv.style.display = "none";
    }, 5000);
  }

  resetForm(): void {
    this.form.reset();
  }

  private handleSubmit(e: Event): void {
    e.preventDefault();
    const formData = new FormData(this.form);
    
    this.onRegister({
      id: formData.get("id"),
      name: formData.get("name"),
      phone: formData.get("phone"),
      email: formData.get("email") || undefined
    });
  }

  private escapeHtml(text: string): string {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}
