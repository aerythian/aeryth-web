import { useMutation, useQuery } from '@tanstack/react-query';
import { insightsService, type ChatTurn } from '../services/insights.service';

export function useRecommendations() {
  return useQuery({
    queryKey: ['ai', 'recommendations'],
    queryFn: () => insightsService.getRecommendations(),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: false,
  });
}

export function useDataChat() {
  return useMutation({
    mutationFn: ({ question, history }: { question: string; history?: ChatTurn[] }) =>
      insightsService.chat(question, history ?? []),
  });
}
