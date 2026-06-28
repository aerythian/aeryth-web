import { useSyncExternalStore } from 'react';
import { authStore } from '@/app/auth/auth-store';

export type Role = 'user' | 'admin' | 'dpo';

/**
 * Current signed-in user + role helpers, read reactively from `authStore`.
 * Re-renders on login/logout (same or other tab) via useSyncExternalStore.
 *
 * RBAC: admin and dpo are equivalent — both get every feature. A regular `user`
 * only gets the dashboard (their own data), profile and API keys.
 */
export function useCurrentUser() {
  const user = useSyncExternalStore(authStore.subscribe, authStore.getUser);

  const role = (user?.role?.toLowerCase() as Role | undefined) ?? undefined;
  const isPrivileged = role === 'admin' || role === 'dpo'; // full access
  const isUser = role === 'user';

  return { user, role, isPrivileged, isUser };
}
