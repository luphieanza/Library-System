export class ItemView {
  private tableBody: HTMLTableSectionElement;
  private form: HTMLFormElement;
  private searchInput: HTMLInputElement;
  private messageDiv: HTMLElement;

  private onSave: (data: any) => void;
  private onDelete: (id: string) => void;
  private onSearch: (keyword: string) => void;

  constructor(
    onSave: (data: any) => void,
    onDelete: (id: string) => void,
    onSearch: (keyword: string) => void
  ) {
    this.onSave = onSave;
    this.onDelete = onDelete;
    this.onSearch = onSearch;

    this.tableBody = document.querySelector("#item-table-body") as HTMLTableSectionElement;
    this.form = document.querySelector("#item-form") as HTMLFormElement;
    this.searchInput = document.querySelector("#item-search") as HTMLInputElement;
    this.messageDiv = document.querySelector("#item-message") as HTMLElement;

    // Bind events
    this.form.addEventListener("submit", (e) => this.handleSubmit(e));
    this.searchInput.addEventListener("input", () => {
      this.onSearch(this.searchInput.value);
    });
  }

  renderItems(items: any[]): void {
    if (items.length === 0) {
      this.tableBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center;">Tidak ada item ditemukan</td>
        </tr>
      `;
      return;
    }

    this.tableBody.innerHTML = items.map(item => `
      <tr>
        <td><code>${this.escapeHtml(item.id)}</code></td>
        <td>${this.escapeHtml(item.type.toUpperCase())}</td>
        <td>${this.escapeHtml(item.title)}</td>
        <td>
          ${item.available_copies !== undefined ? item.available_copies : '-'}
          ${(item.available_copies !== undefined && item.available_copies < 3) ? '<mark>LOW</mark>' : ''}
        </td>
        <td>
          <div class="grid" style="gap: 0.5rem;">
            <button class="btn-edit outline" data-id="${item.id}" style="padding: 0.2rem;">Edit</button>
            <button class="btn-delete outline secondary" data-id="${item.id}" style="padding: 0.2rem;">Hapus</button>
          </div>
        </td>
      </tr>
    `).join("");

    this.bindRowEvents();
  }

  showSuccess(message: string): void {
    this.messageDiv.textContent = message;
    this.messageDiv.style.display = "block";
    this.messageDiv.className = ""; // Reset classes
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
    
    this.onSave({
      id: formData.get("itemId") as string,
      type: formData.get("type") as string,
      title: formData.get("title") as string,
      year: Number(formData.get("year")),
      author_or_issue: formData.get("author_or_issue") as string,
      publisher_or_url: formData.get("publisher_or_url") as string,
      available_copies: Number(formData.get("available_copies")),
    });
  }

  private bindRowEvents(): void {
    this.tableBody.querySelectorAll(".btn-delete").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = (e.target as HTMLElement).dataset.id;
        if (id && confirm("Yakin hapus item ini?")) {
          this.onDelete(id);
        }
      });
    });

    this.tableBody.querySelectorAll(".btn-edit").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = (e.target as HTMLElement).dataset.id;
        alert(`Edit item #${id} — akan diimplementasikan penuh di Praktikum 09`);
      });
    });
  }

  private escapeHtml(text: string): string {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}
