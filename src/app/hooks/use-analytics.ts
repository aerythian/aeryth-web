import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { analyticsService, type ProcessingPolicy, type UpdateProcessingPolicyInput } from '@/app/api/analytics';

const processingPolicyQueryKey = ['analytics', 'processing-policy'] as const;

export function useAnalyticsSummary(userIds?: string[] | null) {
  const ids = userIds && userIds.length ? userIds : null;
  return useQuery({
    queryKey: ['analytics', 'summary', ids],
    queryFn: () => analyticsService.getSummary(ids),
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 60 * 1000, // Refetch every minute
  });
}

export function useAnalyticsTimeseries(days = 30, userIds?: string[] | null) {
  const ids = userIds && userIds.length ? userIds : null;
  return useQuery({
    queryKey: ['analytics', 'timeseries', days, ids],
    queryFn: () => analyticsService.getTimeseries(days, ids),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useUsersUsage() {
  return useQuery({
    queryKey: ['analytics', 'users'],
    queryFn: () => analyticsService.getUsers(),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useToolStatus() {
  return useQuery({
    queryKey: ['analytics', 'tool-status'],
    queryFn: () => analyticsService.getToolStatus(),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useUserModels(userId: string | null) {
  return useQuery({
    queryKey: ['analytics', 'users', userId, 'models'],
    queryFn: () => analyticsService.getUserModels(userId as string),
    enabled: !!userId,
    staleTime: 30 * 1000,
  });
}

export function useModelsUsage() {
  return useQuery({
    queryKey: ['analytics', 'models'],
    queryFn: () => analyticsService.getModels(),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useModelsTimeseries(days = 30) {
  return useQuery({
    queryKey: ['analytics', 'models', 'timeseries', days],
    queryFn: () => analyticsService.getModelsTimeseries(days),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useUsageEvaluation(days: number, workspaceId: string) {
  return useQuery({
    queryKey: ['analytics', 'evaluation', days, workspaceId],
    queryFn: () => analyticsService.getEvaluation(days, workspaceId || undefined),
    retry: false,
  });
}

export function useRiskSummary() {
  return useQuery({
    queryKey: ['analytics', 'risk', 'summary'],
    queryFn: () => analyticsService.getRiskSummary(),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useShadowHosts() {
  return useQuery({
    queryKey: ['analytics', 'risk', 'shadow-hosts'],
    queryFn: () => analyticsService.getShadowHosts(),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useShadowUsers() {
  return useQuery({
    queryKey: ['analytics', 'risk', 'shadow-users'],
    queryFn: () => analyticsService.getShadowUsers(),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useUserShadowHosts(userId: string | null) {
  return useQuery({
    queryKey: ['analytics', 'users', userId, 'shadow-hosts'],
    queryFn: () => analyticsService.getUserShadowHosts(userId as string),
    enabled: !!userId,
    staleTime: 30 * 1000,
  });
}

export function useRiskByProvider() {
  return useQuery({
    queryKey: ['analytics', 'risk', 'by-provider'],
    queryFn: () => analyticsService.getRiskByProvider(),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useRiskByModel() {
  return useQuery({
    queryKey: ['analytics', 'risk', 'by-model'],
    queryFn: () => analyticsService.getRiskByModel(),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useRiskTimeseries(days = 30) {
  return useQuery({
    queryKey: ['analytics', 'risk', 'timeseries', days],
    queryFn: () => analyticsService.getRiskTimeseries(days),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function usePromptUsers() {
  return useQuery({
    queryKey: ['analytics', 'prompt-users'],
    queryFn: () => analyticsService.getPromptUsers(),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function usePromptCategories() {
  return useQuery({
    queryKey: ['analytics', 'prompt-categories'],
    queryFn: () => analyticsService.getPromptCategories(),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useProcessingPolicy() {
  return useQuery({
    queryKey: processingPolicyQueryKey,
    queryFn: () => analyticsService.getProcessingPolicy(),
    staleTime: 30 * 1000,
  });
}

export function useUpdateProcessingPolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProcessingPolicyInput) => analyticsService.updateProcessingPolicy(input),
    onSuccess: (policy: ProcessingPolicy) => queryClient.setQueryData(processingPolicyQueryKey, policy),
  });
}

export function usePromptSearch() {
  return useMutation({
    mutationFn: ({ query, k, userId }: { query: string; k?: number; userId?: string | null }) =>
      analyticsService.searchPrompts(query, k ?? 10, userId ?? null),
  });
}
