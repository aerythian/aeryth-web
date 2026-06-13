import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';

export function useDashboardStats(days: number = 30) {
  return useQuery({
    queryKey: ['dashboard', 'stats', days],
    queryFn: () => dashboardService.getStats(days),
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 60 * 1000, // Refetch every minute
  });
}

export function useDashboardUsage(days: number = 30) {
  return useQuery({
    queryKey: ['dashboard', 'usage', days],
    queryFn: () => dashboardService.getUsage(days),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useDashboardModels(days: number = 30) {
  return useQuery({
    queryKey: ['dashboard', 'models', days],
    queryFn: () => dashboardService.getModels(days),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useDashboardTopUsers(days: number = 30, limit: number = 10) {
  return useQuery({
    queryKey: ['dashboard', 'topUsers', days, limit],
    queryFn: () => dashboardService.getTopUsers(days, limit),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}
