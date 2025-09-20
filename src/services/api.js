const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Helper method to get auth headers
  getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getAuthHeaders(),
      ...options
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Auth endpoints
  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  async getProfile() {
    return this.request('/auth/profile');
  }

  async updateProfile(profileData) {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
  }

  // Trading endpoints
  async getTradingAccount() {
    return this.request('/trading/account');
  }

  async updateBalance(amount, type) {
    return this.request('/trading/account/balance', {
      method: 'PUT',
      body: JSON.stringify({ amount, type })
    });
  }

  async updateProfit(profit) {
    return this.request('/trading/account/profit', {
      method: 'PUT',
      body: JSON.stringify({ profit })
    });
  }

  async createTrade(tradeData) {
    return this.request('/trading/trades', {
      method: 'POST',
      body: JSON.stringify(tradeData)
    });
  }

  async getTrades() {
    return this.request('/trading/trades');
  }

  async getTradeHistory() {
    return this.request('/trading/trade-history');
  }

  async closeTrade(tradeId, profitLoss) {
    return this.request(`/trading/trades/${tradeId}/close`, {
      method: 'PUT',
      body: JSON.stringify({ profitLoss })
    });
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();
export default apiService;
