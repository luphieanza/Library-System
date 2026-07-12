import { ItemView } from "../views/ItemView.js";
import { BrowserAPI } from "../utils/BrowserAPI.js";

export class ItemController {
  private view: ItemView;
  private api: BrowserAPI;
  private currentItems: any[] = [];

  constructor() {
    this.api = new BrowserAPI();

    // Oper Callback dari interaksi HTML (Klik Simpan, Klik Cari, dsb)
    this.view = new ItemView(
      (dataDariForm) => this.handleSave(dataDariForm),
      (id) => this.handleDelete(id),
      (keyword) => this.handleSearch(keyword)
    );

    this.loadItems(); // Download tabel pertama kali
  }

  /**
   * Tanam data ke backend menggunakan Fetch API
   */
  private async handleSave(data: any): Promise<void> {
    try {
      const result = await this.api.itemCreate(data); // Call Backend via HTTP
      
      if (result.success) {
        this.view.showSuccess(`Item disimpan ke dalam Server!`);
        this.view.resetForm();
        await this.loadItems(); // Panggil ulang tabel baru dari Backend
      } else {
        this.view.showError("Server Merespon Gagal: " + result.error);
      }
    } catch (err) {
      this.view.showError("Komputer Putus Koneksi Server.");
    }
  }

  private async loadItems(): Promise<void> {
    const result = await this.api.itemGetAll();
    if (result.success && result.data) {
      this.currentItems = result.data;
      this.view.renderItems(this.currentItems); // Oper ke modul Tabel UI
    }
  }

  private handleDelete(id: string): void {
    // Simulasi delete, in real world we call API
    this.view.showError(`Delete item #${id} belum diimplementasikan di backend`);
  }

  private handleSearch(keyword: string): void {
    const filtered = this.currentItems.filter(item =>
      item.title.toLowerCase().includes(keyword.toLowerCase()) ||
      item.id.toLowerCase().includes(keyword.toLowerCase())
    );
    this.view.renderItems(filtered);
  }
}
