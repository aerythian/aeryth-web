import { Outlet } from 'react-router-dom';
import { colors } from '@/design-system';
import { Sidebar } from './sidebar';
import { Header } from './header';

/** App shell: sidebar + header framing the routed page content. */
export function AppLayout() {
  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: colors.bg }}>
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main
          className="flex-1 overflow-y-auto p-6 border-t-2"
          style={{ backgroundColor: colors.bg, borderColor: colors.border }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
