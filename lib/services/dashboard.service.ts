import { API_CONFIG } from '../config/api';
import { DashboardStats, UsageMetric, ModelUsage, User } from '../types';

class DashboardService {
  private getAuthHeader(): HeadersInit {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return null;
  }

  async getStats(days: number = 30): Promise<DashboardStats> {
    const response = await fetch(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.dashboard.stats}?days=${days}`,
      {
        headers: {
          ...this.getAuthHeader(),
        },
        credentials: 'include',
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch dashboard stats');
    }

    return response.json();
  }

  async getUsage(days: number = 30): Promise<UsageMetric[]> {
    const response = await fetch(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.dashboard.usage}?days=${days}`,
      {
        headers: {
          ...this.getAuthHeader(),
        },
        credentials: 'include',
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch usage data');
    }

    return response.json();
  }

  async getModels(days: number = 30): Promise<ModelUsage[]> {
    const response = await fetch(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.dashboard.models}?days=${days}`,
      {
        headers: {
          ...this.getAuthHeader(),
        },
        credentials: 'include',
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch models data');
    }

    return response.json();
  }

  async getTopUsers(days: number = 30, limit: number = 10): Promise<User[]> {
    const response = await fetch(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.dashboard.topUsers}?days=${days}&limit=${limit}`,
      {
        headers: {
          ...this.getAuthHeader(),
        },
        credentials: 'include',
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch top users');
    }

    return response.json();
  }
}

export const dashboardService = new DashboardService();
