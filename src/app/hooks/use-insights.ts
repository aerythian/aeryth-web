import { useMutation, useQuery } from '@tanstack/react-query';
import { insightsService, type ChatTurn, type RecommendationsResult } from '@/app/api/insights';
import { useCurrentUser } from '@/app/auth/use-current-user';

// Recommendations are slow/rate-limited to generate, so cache the last result in
// localStorage for 12h. The query is seeded from cache (no fetch + never stuck on the
// first load), every fresh result is written back, and Regenerate (refetch) forces a
// new fetch that overwrites the cache.
const REC_KEY = 'aeryth:recommendations';
const REC_TTL = 12 * 60 * 60 * 1000; // 12 hours

function readRecCache(key: string | null): { data: RecommendationsResult; ts: number } | null {
  if (!key) return null;
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data?: RecommendationsResult; ts?: number };
    if (!parsed?.data || typeof parsed.ts !== 'number') return null;
    if (Date.now() - parsed.ts > REC_TTL) {
      localStorage.removeItem(key); // expired
      return null;
    }
    return { data: parsed.data, ts: parsed.ts };
  } catch {
    return null;
  }
}

function writeRecCache(key: string | null, data: RecommendationsResult): void {
  if (!key) return;
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify({ data, ts: Date.now() }));
  } catch {
    // storage unavailable / quota — ignore, falls back to network
  }
}

export function useRecommendations() {
  const { user } = useCurrentUser();
  const cacheKey = user ? `${REC_KEY}:${user.id}` : null;
  const cached = readRecCache(cacheKey);
  return useQuery({
    queryKey: ['ai', 'recommendations', user?.id ?? null],
    enabled: !!user,
    queryFn: async () => {
      const data = await insightsService.getRecommendations();
      writeRecCache(cacheKey, data);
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

export function useDataChat(scope: 'organization' | 'personal' = 'organization') {
  return useMutation({
    mutationFn: ({ question, history }: { question: string; history?: ChatTurn[] }) =>
      insightsService.chat(question, history ?? [], scope),
  });
}
