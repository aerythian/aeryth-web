import { useMutation, useQuery } from '@tanstack/react-query';
import { insightsService, type ChatTurn, type RecommendationsResult } from '@/components/insights/insights.api';

// Recommendations are slow/rate-limited to generate, so cache the last result in
// localStorage for 12h. The query is seeded from cache (no fetch + never stuck on the
// first load), every fresh result is written back, and Regenerate (refetch) forces a
// new fetch that overwrites the cache.
const REC_KEY = 'aery:recommendations';
const REC_TTL = 12 * 60 * 60 * 1000; // 12 hours

function readRecCache(): { data: RecommendationsResult; ts: number } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(REC_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data?: RecommendationsResult; ts?: number };
    if (!parsed?.data || typeof parsed.ts !== 'number') return null;
    if (Date.now() - parsed.ts > REC_TTL) {
      localStorage.removeItem(REC_KEY); // expired
      return null;
    }
    return { data: parsed.data, ts: parsed.ts };
  } catch {
    return null;
  }
}

function writeRecCache(data: RecommendationsResult): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(REC_KEY, JSON.stringify({ data, ts: Date.now() }));
  } catch {
    // storage unavailable / quota — ignore, falls back to network
  }
}

export function useRecommendations() {
  const cached = readRecCache();
  return useQuery({
    queryKey: ['ai', 'recommendations'],
    queryFn: async () => {
      const data = await insightsService.getRecommendations();
      writeRecCache(data);
      return data;
    },
    // Seed from the 12h cache so a valid cache renders instantly and skips the fetch.
    initialData: cached?.data,
    initialDataUpdatedAt: cached?.ts,
    staleTime: REC_TTL,
    gcTime: REC_TTL,
    // The 12h TTL is enforced by readRecCache(): valid cache → seeded data → no fetch;
    // expired/missing → no initialData → it fetches once. So never auto-refetch on mount.
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });
}

export function useDataChat() {
  return useMutation({
    mutationFn: ({ question, history }: { question: string; history?: ChatTurn[] }) =>
      insightsService.chat(question, history ?? []),
  });
}
