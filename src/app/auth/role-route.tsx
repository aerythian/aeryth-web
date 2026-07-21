import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useCurrentUser } from '@/app/auth/use-current-user';
import { isAllowedForUser } from './access';

/** Regular users may only reach the dashboard, their API keys and their profile. */
/**
 * Confines regular `user` accounts to their allowed pages; admins/dpos pass
 * through. Privileged-only routes nest under this guard.
 */
export function RoleRoute() {
  const location = useLocation();
  const { isUser } = useCurrentUser();

  if (isUser && !isAllowedForUser(location.pathname)) {
    return <Navigate to="/app" replace />;
  }

  return <Outlet />;
}
