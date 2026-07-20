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
export const USER_ALLOWED_PATHS = new Set(['/', '/keys', '/profile']);

type NavItem = { name: string; href: string; icon: React.ComponentType<{ className?: string }> };

function NavLink({
  item,
  pathname,
  collapsed,
  index,
}: {
  item: NavItem;
  pathname: string;
  collapsed: boolean;
  index: number;
}) {
  const isActive =
    item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`);
  const Icon = item.icon;
  return (
    <Link
      to={item.href}
      title={collapsed ? item.name : undefined}
      style={{
        backgroundColor: isActive ? 'var(--brutalist-fg)' : 'var(--brutalist-bg)',
        color: isActive ? 'var(--brutalist-inverse)' : 'var(--brutalist-fg)',
        borderColor: 'var(--brutalist-border)',
      }}
      className={`group flex items-center ${collapsed ? 'justify-center px-0' : 'gap-3 px-3'} min-h-14 border-b-2 text-sm font-bold transition-none hover:bg-[var(--brutalist-fg)] hover:text-[var(--brutalist-inverse)]`}
    >
      {!collapsed && <span className="architectural-index w-7 opacity-60">{String(index + 1).padStart(2, '0')}</span>}
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span className="whitespace-nowrap flex-1">{item.name}</span>}
      {!collapsed && (
        <span aria-hidden="true" className="text-base">
          {isActive ? '■' : '□'}
        </span>
      )}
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
    { name: intl.formatMessage({ defaultMessage: 'Users' }), href: '/users', icon: Users },
    { name: intl.formatMessage({ defaultMessage: 'Models' }), href: '/models', icon: Database },
    { name: intl.formatMessage({ defaultMessage: 'Prompts' }), href: '/prompts', icon: MessageSquare },
    { name: intl.formatMessage({ defaultMessage: 'Risk' }), href: '/risk', icon: ShieldAlert },
    { name: intl.formatMessage({ defaultMessage: 'Insights' }), href: '/insights', icon: Sparkles },
    { name: intl.formatMessage({ defaultMessage: 'API Keys' }), href: '/keys', icon: Key },
    { name: intl.formatMessage({ defaultMessage: 'Devices' }), href: '/devices', icon: MonitorCog },
  ];
  const orgNavigation = [
    { name: intl.formatMessage({ defaultMessage: 'Profile' }), href: '/profile', icon: UserCircle },
    { name: intl.formatMessage({ defaultMessage: 'Organization' }), href: '/organization', icon: Building2 },
    { name: intl.formatMessage({ defaultMessage: 'Settings' }), href: '/settings', icon: SettingsIcon },
    { name: intl.formatMessage({ defaultMessage: 'Pricing' }), href: '/pricing', icon: Zap },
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
      style={{
        width: collapsed ? '72px' : '292px',
        backgroundColor: 'var(--brutalist-bg)',
        borderColor: 'var(--brutalist-border)',
      }}
      className="flex flex-col border-r-4 overflow-hidden transition-[width] duration-200"
    >
      {/* HEADER */}
      <div
        className="h-24 flex items-center px-4 border-b-4"
        style={{
          backgroundColor: 'var(--brutalist-bg)',
          borderColor: 'var(--brutalist-border)',
        }}
      >
        <Link
          to="/"
          title="Aery"
          className={`flex items-center gap-2 font-bold text-lg ${collapsed ? 'justify-center w-full' : ''}`}
          style={{
            borderBottom: 'none',
            backgroundColor: 'transparent',
            color: 'var(--brutalist-fg)',
          }}
        >
          <AeryLogo size={collapsed ? 38 : 50} />
          {!collapsed && (
            <span className="text-3xl tracking-[-0.12em]" style={{ color: 'var(--brutalist-fg)' }}>
              AERY
            </span>
          )}
        </Link>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--brutalist-bg)' }}>
        {navItems.map((item, index) => (
          <NavLink key={item.name} item={item} pathname={pathname} collapsed={collapsed} index={index} />
        ))}

        {/* ORG SECTION */}
        <div
          className="px-4 py-3 border-y-4 text-9px font-bold tracking-widest text-left"
          style={{
            backgroundColor: 'var(--brutalist-grid)',
            borderColor: 'var(--brutalist-border)',
            color: 'var(--brutalist-muted)',
          }}
        >
          {collapsed ? '•••' : intl.formatMessage({ defaultMessage: 'ACCOUNT' })}
        </div>
        {orgItems.map((item, index) => (
          <NavLink
            key={item.name}
            item={item}
            pathname={pathname}
            collapsed={collapsed}
            index={navItems.length + index}
          />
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
        className="flex items-center justify-center gap-2 p-5 border-t-4 text-9px font-bold tracking-widest transition-none"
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
