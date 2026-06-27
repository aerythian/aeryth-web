import { QueryClient } from '@tanstack/react-query';

/** Shared TanStack Query client. Tuned for a dashboard: short stale window, no focus refetch. */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minute
        refetchOnWindowFocus: false,
      },
    },
  });
}
