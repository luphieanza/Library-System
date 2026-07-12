import { MemberView } from "../views/MemberView.js";
import { BrowserAPI } from "../utils/BrowserAPI.js";

export class MemberController {
  private view: MemberView;
  private api: BrowserAPI;

  constructor() {
    this.api = new BrowserAPI();
    this.view = new MemberView((data) => this.handleRegister(data));

    this.loadTopMembers();
  }

  private async loadTopMembers(): Promise<void> {
    try {
      const result = await this.api.memberGetTop();
      if (result.success && result.data) {
        this.view.renderTopMembers(result.data);
      }
    } catch (err) {
      console.error("Gagal memuat member");
    }
  }

  private async handleRegister(data: any): Promise<void> {
    try {
      const result = await this.api.memberCreate(data);
      
      if (result.success) {
        this.view.showSuccess(`Member ${data.name} berhasil didaftarkan!`);
        this.view.resetForm();
        await this.loadTopMembers();
      } else {
        this.view.showError(result.error);
      }
    } catch (err) {
      this.view.showError("Komputer putus koneksi ke server.");
    }
  }
}
