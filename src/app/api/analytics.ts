import { API_CONFIG } from '@/app/api/endpoints';
import { authStore } from '@/app/auth/auth-store';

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

export interface UserUsageRow {
  userId: string;
  eventCount: number;
  costUsd: number;
  co2g: number;
  tokens: number;
  modelCount: number;
  shadowCount: number;
}

export interface ToolStatusSlice {
  status: string;
  count: number;
}

export interface UserModelRow {
  model: string;
  provider: string | null;
  count: number;
  costUsd: number;
  tokens: number;
}

export interface ModelUsageRow {
  model: string;
  provider: string | null;
  requests: number;
  userCount: number;
  costUsd: number;
  co2g: number;
  tokensIn: number;
  tokensOut: number;
  tokens: number;
  avgLatencyMs: number;
  shadowCount: number;
}

export interface ModelTrendPoint {
  date: string;
  model: string;
  eventCount: number;
}

export interface RiskSummary {
  totalEvents: number;
  approvedEvents: number;
  shadowEvents: number;
  unknownEvents: number;
  shadowShare: number;
  shadowCostUsd: number;
  shadowUsers: number;
  shadowHosts: number;
  shadowTokensIn: number;
  personalUseEvents: number;
  personalUseShare: number;
  classification: { classification: string; count: number }[];
}

export interface ShadowHost {
  host: string;
  provider: string | null;
  count: number;
  costUsd: number;
  tokensIn: number;
  userCount: number;
}

export interface ShadowUser {
  userId: string;
  shadowCount: number;
  costUsd: number;
  hostCount: number;
  shadowTokensIn: number;
  personalUseEvents: number;
  totalEvents: number;
}

export interface RiskProviderRow {
  provider: string;
  approved: number;
  shadow: number;
  unknown: number;
  total: number;
}

export interface UserShadowHostRow {
  host: string;
  provider: string | null;
  count: number;
  tokensIn: number;
  costUsd: number;
}

export interface RiskTrendPoint {
  date: string;
  approved: number;
  shadow: number;
  unknown: number;
}

export interface PromptUserRow {
  userId: string;
  totalEvents: number;
  personalEvents: number;
  ambiguousEvents: number;
  professionalEvents: number;
  sensitiveEvents: number;
  capturedEvents: number;
  avgSensitivity: number;
}

export interface SensitiveCategory {
  category: string;
  count: number;
}

export interface PromptSearchHit {
  eventRef: string;
  userId: string | null;
  similarity: number;
  text: string | null;
  classification: string | null;
  riskLevel: string | null;
  sensitivityScore: number | null;
  categories: string[] | null;
  model: string | null;
  provider: string | null;
  tokensIn: number | null;
  ts: string | null;
}

export interface PromptSearchResult {
  query: string;
  results: PromptSearchHit[];
}

class AnalyticsService {
  private getAuthHeader(): HeadersInit {
    const token = authStore.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async getSummary(userIds?: string[] | null): Promise<AnalyticsSummary> {
    // Optional team filter: restrict the summary to a team's member ids.
    const qs = userIds && userIds.length ? `?userIds=${encodeURIComponent(userIds.join(','))}` : '';
    const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.summary}${qs}`, {
      headers: {
        ...this.getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch analytics summary');
    }

    return response.json();
  }

  async getTimeseries(days = 30, userIds?: string[] | null): Promise<UsageTrendPoint[]> {
    const team = userIds && userIds.length ? `&userIds=${encodeURIComponent(userIds.join(','))}` : '';
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.timeseries}?days=${days}${team}`;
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

  async getUsers(): Promise<UserUsageRow[]> {
    const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.users}`, {
      headers: { ...this.getAuthHeader() },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user breakdown');
    }

    return response.json();
  }

  async getToolStatus(): Promise<ToolStatusSlice[]> {
    const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.toolStatus}`, {
      headers: { ...this.getAuthHeader() },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch tool status breakdown');
    }

    return response.json();
  }

  async getUserModels(userId: string): Promise<UserModelRow[]> {
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.users}/${encodeURIComponent(userId)}/models`;
    const response = await fetch(url, { headers: { ...this.getAuthHeader() } });

    if (!response.ok) {
      throw new Error('Failed to fetch user models');
    }

    return response.json();
  }

  async getModels(): Promise<ModelUsageRow[]> {
    const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.models}`, {
      headers: { ...this.getAuthHeader() },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch model breakdown');
    }

    return response.json();
  }

  async getModelsTimeseries(days = 30): Promise<ModelTrendPoint[]> {
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.modelsTimeseries}?days=${days}`;
    const response = await fetch(url, { headers: { ...this.getAuthHeader() } });

    if (!response.ok) {
      throw new Error('Failed to fetch model timeseries');
    }

    return response.json();
  }

  async getRiskSummary(): Promise<RiskSummary> {
    const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.riskSummary}`, {
      headers: { ...this.getAuthHeader() },
    });
    if (!response.ok) throw new Error('Failed to fetch risk summary');
    return response.json();
  }

  async getShadowHosts(): Promise<ShadowHost[]> {
    const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.riskShadowHosts}`, {
      headers: { ...this.getAuthHeader() },
    });
    if (!response.ok) throw new Error('Failed to fetch shadow hosts');
    return response.json();
  }

  async getShadowUsers(): Promise<ShadowUser[]> {
    const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.riskShadowUsers}`, {
      headers: { ...this.getAuthHeader() },
    });
    if (!response.ok) throw new Error('Failed to fetch shadow users');
    return response.json();
  }

  async getUserShadowHosts(userId: string): Promise<UserShadowHostRow[]> {
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.users}/${encodeURIComponent(userId)}/shadow-hosts`;
    const response = await fetch(url, { headers: { ...this.getAuthHeader() } });
    if (!response.ok) throw new Error('Failed to fetch user shadow hosts');
    return response.json();
  }

  async getRiskByProvider(): Promise<RiskProviderRow[]> {
    const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.riskByProvider}`, {
      headers: { ...this.getAuthHeader() },
    });
    if (!response.ok) throw new Error('Failed to fetch risk by provider');
    return response.json();
  }

  async getRiskTimeseries(days = 30): Promise<RiskTrendPoint[]> {
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.riskTimeseries}?days=${days}`;
    const response = await fetch(url, { headers: { ...this.getAuthHeader() } });
    if (!response.ok) throw new Error('Failed to fetch risk timeseries');
    return response.json();
  }

  async getPromptUsers(): Promise<PromptUserRow[]> {
    const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.promptUsers}`, {
      headers: { ...this.getAuthHeader() },
    });
    if (!response.ok) throw new Error('Failed to fetch prompt users');
    return response.json();
  }

  async getPromptCategories(): Promise<SensitiveCategory[]> {
    const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.analytics.promptCategories}`, {
      headers: { ...this.getAuthHeader() },
    });
    if (!response.ok) throw new Error('Failed to fetch prompt categories');
    return response.json();
  }

  async searchPrompts(query: string, k = 10, userId?: string | null): Promise<PromptSearchResult> {
    const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.content.search}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...this.getAuthHeader() },
      body: JSON.stringify({ query, k, ...(userId ? { userId } : {}) }),
    });
    if (!response.ok) throw new Error('Failed to search prompts');
    return response.json();
  }
}

export const analyticsService = new AnalyticsService();
