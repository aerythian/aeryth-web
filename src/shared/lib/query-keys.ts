/**
 * Centralized TanStack Query key factory. Features extend this so invalidation
 * stays consistent and typo-free across the app.
 */
export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  analytics: {
    summary: (userIds: string[] | null) => ['analytics', 'summary', userIds] as const,
    timeseries: (days: number, userIds: string[] | null) =>
      ['analytics', 'timeseries', days, userIds] as const,
  },
} as const;
