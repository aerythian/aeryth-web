import { Outlet } from 'react-router-dom';
import { Sidebar } from './sidebar';
import { Header } from './header';

/**
 * App shell rendered by the protected layout route: sidebar + header framing the
 * routed page (<Outlet/>). Auth and role gating are handled by the router
 * (ProtectedRoute / RoleRoute).
 */
export function AppLayout() {
  return (
    <div className="flex h-dvh overflow-hidden" style={{ backgroundColor: 'var(--brutalist-bg)' }}>
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main
          className="flex-1 overflow-y-auto p-6 max-sm:p-3"
          style={{
            backgroundColor: 'var(--brutalist-bg)',
            borderColor: 'var(--brutalist-border)',
          }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
