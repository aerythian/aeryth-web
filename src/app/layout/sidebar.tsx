import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { AeryLogo } from '@/ui-elements/common/aery-logo';
import { useCurrentUser } from '@/app/auth/use-current-user';
import {
  LayoutDashboard,
  Users,
  Database,
  MessageSquare,
  ShieldAlert,
  Key,
  Sparkles,
  FolderKanban,
  Building2,
  Zap,
  UserCircle,
  MonitorCog,
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useIntl } from 'react-intl';

/** Regular users only get the dashboard, their API keys and their profile. */
export const USER_ALLOWED_PATHS = new Set(['/app', '/app/keys', '/app/profile']);

type NavItem = { name: string; href: string; icon: React.ComponentType<{ className?: string }> };

function NavLink({ item, pathname, collapsed }: { item: NavItem; pathname: string; collapsed: boolean }) {
  const isActive =
    item.href === '/app' ? pathname === '/app' : pathname === item.href || pathname.startsWith(`${item.href}/`);
  const Icon = item.icon;
  return (
    <Link
      to={item.href}
      title={collapsed ? item.name : undefined}
      style={{
        backgroundColor: isActive ? 'var(--brutalist-accent)' : 'var(--brutalist-bg)',
        color: isActive ? 'var(--brutalist-bg)' : 'var(--brutalist-muted)',
        borderColor: 'var(--brutalist-border)',
      }}
      className={`flex items-center ${collapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3 border-b text-sm font-medium transition-all duration-100 hover:text-[var(--brutalist-fg)] hover:bg-[var(--brutalist-grid)]`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span className="whitespace-nowrap">{item.name}</span>}
    </Link>
  );
}

export function Sidebar() {
  const intl = useIntl();
  const { pathname } = useLocation();
  const { isUser } = useCurrentUser();
  const [collapsed, setCollapsed] = useState(false);

  const navigation = [
    { name: intl.formatMessage({ defaultMessage: 'Dashboard' }), href: '/app', icon: LayoutDashboard },
    { name: intl.formatMessage({ defaultMessage: 'Workspaces' }), href: '/app/workspaces', icon: FolderKanban },
    { name: intl.formatMessage({ defaultMessage: 'Users' }), href: '/app/users', icon: Users },
    { name: intl.formatMessage({ defaultMessage: 'Models' }), href: '/app/models', icon: Database },
    { name: intl.formatMessage({ defaultMessage: 'Prompts' }), href: '/app/prompts', icon: MessageSquare },
    { name: intl.formatMessage({ defaultMessage: 'Risk' }), href: '/app/risk', icon: ShieldAlert },
    { name: intl.formatMessage({ defaultMessage: 'Insights' }), href: '/app/insights', icon: Sparkles },
    { name: intl.formatMessage({ defaultMessage: 'API Keys' }), href: '/app/keys', icon: Key },
    { name: intl.formatMessage({ defaultMessage: 'Devices' }), href: '/app/devices', icon: MonitorCog },
  ];
  const orgNavigation = [
    { name: intl.formatMessage({ defaultMessage: 'Profile' }), href: '/app/profile', icon: UserCircle },
    { name: intl.formatMessage({ defaultMessage: 'Organization' }), href: '/app/organization', icon: Building2 },
    { name: intl.formatMessage({ defaultMessage: 'Settings' }), href: '/app/settings', icon: SettingsIcon },
    { name: intl.formatMessage({ defaultMessage: 'Pricing' }), href: '/app/pricing', icon: Zap },
  ];

  // Regular users only see Dashboard / API Keys / Profile.
  const navItems = isUser ? navigation.filter((i) => USER_ALLOWED_PATHS.has(i.href)) : navigation;
  const orgItems = isUser ? orgNavigation.filter((i) => USER_ALLOWED_PATHS.has(i.href)) : orgNavigation;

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
      className="flex flex-col border-r overflow-hidden transition-[width] duration-200"
      style={{
        width: collapsed ? '64px' : '240px',
        backgroundColor: 'var(--brutalist-grid)',
        borderColor: 'var(--brutalist-border)',
      }}
    >
      {/* HEADER */}
      <div
        className="h-16 flex items-center px-4 border-b"
        style={{
          backgroundColor: 'var(--brutalist-bg)',
          borderColor: 'var(--brutalist-border)',
        }}
      >
        <Link
          to="/app"
          title="Aery"
          className={`flex items-center gap-2 font-bold text-lg ${collapsed ? 'justify-center w-full' : ''}`}
          style={{
            borderBottom: 'none',
            backgroundColor: 'transparent',
            color: 'var(--brutalist-fg)',
          }}
        >
          <AeryLogo size={collapsed ? 30 : 44} />
          {!collapsed && <span style={{ color: 'var(--brutalist-fg)' }}>Aery</span>}
        </Link>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--brutalist-bg)' }}>
        {navItems.map((item) => (
          <NavLink key={item.name} item={item} pathname={pathname} collapsed={collapsed} />
        ))}

        {/* ORG SECTION */}
        <div
          className="px-4 py-2 border-y text-9px font-bold tracking-widest text-center"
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
        className="flex items-center justify-center gap-2 p-4 border-t text-9px font-bold tracking-widest transition-colors hover:text-[var(--brutalist-fg)]"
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
