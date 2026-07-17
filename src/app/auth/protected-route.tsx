import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { authStore } from '../auth/auth-store';

/**
 * Gate for authenticated routes. Unauthenticated visitors are bounced to
 * /login with a ?redirect back to where they were headed.
 */
export function ProtectedRoute() {
  const location = useLocation();

  if (!authStore.isAuthenticated()) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  return <Outlet />;
}
