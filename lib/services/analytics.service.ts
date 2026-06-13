import { API_CONFIG } from '../config/api';
import { authService } from './auth.service';

export interface AnalyticsSummary {
  totalCostUsd: number;
  totalCo2g: number;
  totalTokens: number;
  eventCount: number;
  activeUsers: number;
  byModel: {
    model: string;
    provider: string;
    count: number;
    costUsd: number;
  }[];
  shadowToolCount: number;
  topUsers: {
    userId: string;
    costUsd: number;
  }[];
}

export interface UsageTrendPoint {
  date: string;
  eventCount: number;
  costUsd: number;
  tokens: number;
}

class AnalyticsService {
  private getAuthHeader(): HeadersInit {
    const token = authService.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async getSummary(): Promise<AnalyticsSummary> {
    const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.summary}`, {
      headers: {
        ...this.getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch analytics summary');
    }

    return response.json();
  }

  async getTimeseries(days = 30): Promise<UsageTrendPoint[]> {
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.timeseries}?days=${days}`;
    const response = await fetch(url, {
      headers: {
        ...this.getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch usage timeseries');
    }

    return response.json();
  }
}

export const analyticsService = new AnalyticsService();
