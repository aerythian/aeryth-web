import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/lib/query-keys';
import { dashboardApi } from '../api/dashboard.api';

const LIVE = { staleTime: 30 * 1000, refetchInterval: 60 * 1000 } as const;

export function useAnalyticsSummary(userIds: string[] | null = null) {
  return useQuery({
    queryKey: queryKeys.analytics.summary(userIds),
    queryFn: () => dashboardApi.getSummary(userIds),
    ...LIVE,
  });
}

export function useUsageTimeseries(days = 30, userIds: string[] | null = null) {
  return useQuery({
    queryKey: queryKeys.analytics.timeseries(days, userIds),
    queryFn: () => dashboardApi.getTimeseries(days, userIds),
    ...LIVE,
  });
}
