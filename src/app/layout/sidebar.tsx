import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { AerythLogo } from '@/ui-elements/common/aeryth-logo';
import { useCurrentUser } from '@/app/auth/use-current-user';
import { isAllowedForUser } from '@/app/auth/access';
import {
  LayoutDashboard,
  Database,
  ShieldAlert,
  FolderKanban,
  Building2,
  Zap,
  UserCircle,
  Boxes,
  Box,
  Route,
  ClipboardCheck,
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useIntl } from 'react-intl';

type NavItem = { name: string; href: string; icon: React.ComponentType<{ className?: string }> };

function NavLink({ item, pathname, collapsed }: { item: NavItem; pathname: string; collapsed: boolean }) {
  const isActive =
    item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`);
  const Icon = item.icon;
  return (
    <Link
      to={item.href}
      aria-label={item.name}
      aria-current={isActive ? 'page' : undefined}
      title={item.name}
      style={{
        backgroundColor: isActive ? 'var(--brutalist-accent)' : 'var(--brutalist-bg)',
        color: isActive ? 'var(--brutalist-bg)' : 'var(--brutalist-muted)',
        borderColor: 'var(--brutalist-border)',
      }}
      className={`flex items-center ${collapsed ? 'justify-center px-0' : 'gap-3 px-4 max-sm:justify-center max-sm:px-0'} py-3 border-b text-sm font-medium transition-all duration-100 hover:text-[var(--brutalist-fg)] hover:bg-[var(--brutalist-grid)]`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span className="whitespace-nowrap max-sm:hidden">{item.name}</span>}
    </Link>
  );
}

export function Sidebar() {
  const intl = useIntl();
  const { pathname } = useLocation();
  const { isUser } = useCurrentUser();
  const [collapsed, setCollapsed] = useState(false);

  const navigation = [
    { name: intl.formatMessage({ defaultMessage: 'Dashboard' }), href: '/', icon: LayoutDashboard },
    { name: intl.formatMessage({ defaultMessage: 'Workspaces' }), href: '/workspaces', icon: FolderKanban },
    { name: intl.formatMessage({ defaultMessage: 'Models' }), href: '/models', icon: Database },
    { name: intl.formatMessage({ defaultMessage: 'Evals' }), href: '/evals', icon: ClipboardCheck },
    { name: intl.formatMessage({ defaultMessage: 'Risk' }), href: '/risk', icon: ShieldAlert },
    { name: intl.formatMessage({ defaultMessage: 'Sandboxes' }), href: '/sandboxes', icon: Box },
    { name: intl.formatMessage({ defaultMessage: 'API Gateway' }), href: '/gateway', icon: Route },
    { name: intl.formatMessage({ defaultMessage: 'Resource Management' }), href: '/resources', icon: Boxes },
  ];
  const orgNavigation = [
    { name: intl.formatMessage({ defaultMessage: 'Profile' }), href: '/profile', icon: UserCircle },
    { name: intl.formatMessage({ defaultMessage: 'Organization' }), href: '/organization', icon: Building2 },
    { name: intl.formatMessage({ defaultMessage: 'Settings' }), href: '/settings', icon: SettingsIcon },
    { name: intl.formatMessage({ defaultMessage: 'Pricing' }), href: '/pricing', icon: Zap },
  ];

  const navItems = isUser ? navigation.filter((i) => isAllowedForUser(i.href)) : navigation;
  const orgItems = isUser ? orgNavigation.filter((i) => isAllowedForUser(i.href)) : orgNavigation;

  // Restore persisted state on mount (client-only, avoids hydration mismatch).
  useEffect(() => {
    if (localStorage.getItem('sidebar-collapsed') === '1') setCollapsed(true);
  }, []);

  const toggle = () =>
    setCollapsed((c) => {
      const next = !c;
      localStorage.setItem('sidebar-collapsed', next ? '1' : '0');
      return next;
    });

  return (
    <div
      className={`flex shrink-0 flex-col border-r overflow-hidden transition-[width] duration-200 ${collapsed ? 'w-[64px]' : 'w-[240px] max-sm:w-[56px]'}`}
      style={{
        backgroundColor: 'var(--brutalist-grid)',
        borderColor: 'var(--brutalist-border)',
      }}
    >
      {/* HEADER */}
      <div
        className="h-16 flex items-center px-4 border-b max-sm:px-2"
        style={{
          backgroundColor: 'var(--brutalist-bg)',
          borderColor: 'var(--brutalist-border)',
        }}
      >
        <Link
          to="/"
          title="Aeryth"
          className={`flex items-center gap-2 font-bold text-lg max-sm:w-full max-sm:justify-center ${collapsed ? 'justify-center w-full' : ''}`}
          style={{
            borderBottom: 'none',
            backgroundColor: 'transparent',
            color: 'var(--brutalist-fg)',
          }}
        >
          <AerythLogo size={collapsed ? 30 : 44} />
          {!collapsed && (
            <span className="max-sm:hidden" style={{ color: 'var(--brutalist-fg)' }}>
              Aeryth
            </span>
          )}
        </Link>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--brutalist-bg)' }}>
        {navItems.map((item) => (
          <NavLink key={item.name} item={item} pathname={pathname} collapsed={collapsed} />
        ))}

        {/* ORG SECTION */}
        <div
          className="px-4 py-2 border-y text-9px font-bold tracking-widest text-center max-sm:px-1 max-sm:text-[8px] max-sm:tracking-normal"
          style={{
            backgroundColor: 'var(--brutalist-grid)',
            borderColor: 'var(--brutalist-border)',
            color: 'var(--brutalist-muted)',
          }}
        >
          {collapsed ? '•••' : intl.formatMessage({ defaultMessage: 'ACCOUNT' })}
        </div>
        {orgItems.map((item) => (
          <NavLink key={item.name} item={item} pathname={pathname} collapsed={collapsed} />
        ))}
      </nav>

      {/* COLLAPSE TOGGLE */}
      <button
        onClick={toggle}
        title={
          collapsed
            ? intl.formatMessage({ defaultMessage: 'Expand sidebar' })
            : intl.formatMessage({ defaultMessage: 'Collapse sidebar' })
        }
        aria-label={
          collapsed
            ? intl.formatMessage({ defaultMessage: 'Expand sidebar' })
            : intl.formatMessage({ defaultMessage: 'Collapse sidebar' })
        }
        className="flex items-center justify-center gap-2 p-4 border-t text-9px font-bold tracking-widest transition-colors hover:text-[var(--brutalist-fg)] max-sm:hidden"
        style={{
          backgroundColor: 'var(--brutalist-grid)',
          borderColor: 'var(--brutalist-border)',
          color: 'var(--brutalist-muted)',
        }}
      >
        {collapsed ? (
          <ChevronRight className="h-4 w-4 shrink-0" />
        ) : (
          <>
            <ChevronLeft className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">{intl.formatMessage({ defaultMessage: 'COLLAPSE' })}</span>
          </>
        )}
      </button>
    </div>
  );
}
