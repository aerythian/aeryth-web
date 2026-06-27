import { QueryClientProvider } from '@tanstack/react-query';
import { useState, type PropsWithChildren } from 'react';
import { ThemeProvider } from '@/shared/theme/theme-provider';
import { createQueryClient } from './query-client';

/** App-wide providers: server-state (TanStack Query) + theme. */
export function Providers({ children }: PropsWithChildren) {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>{children}</ThemeProvider>
    </QueryClientProvider>
  );
}
