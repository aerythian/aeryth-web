import { apiClient } from '@/shared/api/client';
import { endpoints } from '@/shared/api/endpoints';

export interface AnalyticsSummary {
  totalCostUsd: number;
  totalCo2g: number;
  totalTokens: number;
  eventCount: number;
  activeUsers: number;
  byModel: { model: string; provider: string; count: number; costUsd: number }[];
  shadowToolCount: number;
  topUsers: { userId: string; costUsd: number }[];
}

export interface UsageTrendPoint {
  date: string;
  eventCount: number;
  costUsd: number;
  tokens: number;
}

/** Optional team filter: a comma-joined list of member ids, or null for all. */
function userIdsParam(userIds: string[] | null): string | undefined {
  return userIds && userIds.length ? userIds.join(',') : undefined;
}

export const dashboardApi = {
  getSummary: (userIds: string[] | null = null) =>
    apiClient.get<AnalyticsSummary>(endpoints.analytics.summary, {
      params: { userIds: userIdsParam(userIds) },
    }),

  getTimeseries: (days = 30, userIds: string[] | null = null) =>
    apiClient.get<UsageTrendPoint[]>(endpoints.analytics.timeseries, {
      params: { days, userIds: userIdsParam(userIds) },
    }),
};
