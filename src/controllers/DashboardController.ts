import { DashboardView } from "../views/DashboardView.js";
import { BrowserAPI } from "../utils/BrowserAPI.js";

export class DashboardController {
  private view: DashboardView;
  private api: BrowserAPI;

  constructor() {
    this.api = new BrowserAPI();
    this.view = new DashboardView();

    this.loadDashboard();
  }

  private async loadDashboard(): Promise<void> {
    const result = await this.api.getDashboardMetrics();
    
    if (result.success && result.data) {
      this.view.renderMetrics({
        totalItems: result.data.totalItems,
        activeLoans: result.data.activeLoans,
        overdueLoans: result.data.overdueLoans
      });

      this.view.renderLowStockTable(result.data.lowStockItems);
    } else {
      console.error("Gagal memuat dashboard:", result.error);
    }
  }
}
