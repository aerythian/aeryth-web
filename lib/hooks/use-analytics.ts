import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '../services/analytics.service';

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: ['analytics', 'summary'],
    queryFn: () => analyticsService.getSummary(),
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 60 * 1000, // Refetch every minute
  });
}

export function useAnalyticsTimeseries(days = 30) {
  return useQuery({
    queryKey: ['analytics', 'timeseries', days],
    queryFn: () => analyticsService.getTimeseries(days),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}
