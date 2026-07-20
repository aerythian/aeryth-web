import { Outlet } from 'react-router-dom';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { FloatingChat } from '@/components/insights/floating-chat';
import { useCurrentUser } from '@/app/auth/use-current-user';
import { useIntl } from 'react-intl';

/**
 * App shell rendered by the protected layout route: sidebar + header framing the
 * routed page (<Outlet/>). Auth and role gating are handled by the router
 * (ProtectedRoute / RoleRoute). The AI data agent is a privileged feature.
 */
export function AppLayout() {
  const intl = useIntl();
  const { isPrivileged } = useCurrentUser();

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--brutalist-bg)' }}>
      <Sidebar />
      <div
        className="flex min-w-0 flex-1 flex-col overflow-hidden border-y"
        style={{ borderColor: 'var(--brutalist-border)' }}
      >
        <Header />
        <main
          className="command-scrollbar flex-1 overflow-y-auto p-3 md:p-4 border-t"
          style={{
            backgroundColor: 'var(--brutalist-bg)',
            borderColor: 'var(--brutalist-border)',
          }}
        >
          <Outlet />
        </main>
        <footer
          className="hidden h-6 shrink-0 items-center justify-between border-t px-3 md:flex"
          style={{ backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-border)' }}
          aria-hidden="true"
        >
          <span className="telemetry-label">{intl.formatMessage({ defaultMessage: 'AERYTH // CONTROL SURFACE' })}</span>
          <span className="telemetry-label">
            {intl.formatMessage({ defaultMessage: 'SYS:ONLINE · TLS:ACTIVE · REF:AE-01' })}
          </span>
        </footer>
      </div>
      {isPrivileged && <FloatingChat />}
    </div>
  );
}
