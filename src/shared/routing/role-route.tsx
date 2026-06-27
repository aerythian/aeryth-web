import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useCurrentUser } from '@/features/auth/hooks/use-auth';

/** Regular users may only reach the dashboard, their API keys and their profile. */
export const USER_ALLOWED_PATHS = new Set(['/', '/keys', '/profile']);

export function isAllowedForUser(pathname: string): boolean {
  return pathname === '/' || pathname.startsWith('/keys') || pathname.startsWith('/profile');
}

/**
 * Confines regular `user` accounts to their allowed pages; admins/dpos pass
 * through. Privileged-only routes nest under this guard.
 */
export function RoleRoute() {
  const location = useLocation();
  const { isUser } = useCurrentUser();

  if (isUser && !isAllowedForUser(location.pathname)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
