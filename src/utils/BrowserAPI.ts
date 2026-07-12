const API_BASE_URL = 'http://localhost:3000/api';

export class BrowserAPI {
  // Fungsi bantuan HTTP Request Private
  private async fetchApi(endpoint: string, options: RequestInit = {}) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        }
      });
      return await response.json();
    } catch (error) {
      console.error(`Gagal menghubungkan ke server ${endpoint}:`, error);
      return { success: false, error: String(error) };
    }
  }

  // Panggil Endpoint Backend 
  async itemGetAll(): Promise<any> {
    return this.fetchApi('/items');
  }

  // Panggil Endpoint Simpan Objek Backend
  async itemCreate(data: Record<string, unknown>): Promise<any> {
    return this.fetchApi('/items', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // Panggil Endpoint Dashboard
  async getDashboardMetrics(): Promise<any> {
    return this.fetchApi('/reports/dashboard');
  }

  // Get All Loans
  async loanGetAll(): Promise<any> {
    return this.fetchApi('/loans');
  }

  // Get Top Members
  async memberGetTop(): Promise<any> {
    return this.fetchApi('/members');
  }

  // Get Member By ID
  async memberGet(id: string): Promise<any> {
    return this.fetchApi(`/members/${id}`);
  }

  // Register Member
  async memberCreate(data: Record<string, unknown>): Promise<any> {
    return this.fetchApi('/members', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // Get Fines Report
  async getFinesReport(startDate: string, endDate: string): Promise<any> {
    return this.fetchApi(`/reports/fines?start=${startDate}&end=${endDate}`);
  }

  // Panggil Endpoint Borrow
  async borrowItem(data: Record<string, unknown>): Promise<any> {
    return this.fetchApi('/loans/borrow', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // Panggil Endpoint Return
  async returnItem(data: Record<string, unknown>): Promise<any> {
    return this.fetchApi('/loans/return', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }
}
