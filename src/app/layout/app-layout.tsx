import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { FloatingChat } from '@/components/insights/floating-chat';
import { useCurrentUser } from '@/app/auth/use-current-user';

/**
 * App shell rendered by the protected layout route: sidebar + header framing the
 * routed page (<Outlet/>). Auth and role gating are handled by the router
 * (ProtectedRoute / RoleRoute). The AI data agent is a privileged feature.
 */
export function AppLayout() {
  const { isPrivileged } = useCurrentUser();
  const { pathname } = useLocation();

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--brutalist-bg)' }}>
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main
          className="flex-1 overflow-y-auto p-6 border-t-2 max-sm:p-3"
          style={{
            backgroundColor: 'var(--brutalist-bg)',
            borderColor: 'var(--brutalist-border)',
          }}
        >
          <Outlet />
        </main>
      </div>
      {isPrivileged && pathname !== '/' && <FloatingChat />}
    </div>
  );
}
