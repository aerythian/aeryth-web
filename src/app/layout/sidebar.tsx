import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Box, Boxes, Building2, ClipboardCheck, Database, FolderKanban, LayoutDashboard,
  PanelLeftClose, PanelLeftOpen, Route, Settings, ShieldAlert, UserCircle,
  type LucideIcon,
} from 'lucide-react';
import { useIntl } from 'react-intl';
import { isAllowedForUser } from '@/app/auth/access';
import { useCurrentUser } from '@/app/auth/use-current-user';
import { SidebarAccount } from '@/app/layout/sidebar-account';
import { SidebarSearch } from '@/app/layout/sidebar-search';
import { RythChat } from '@/components/insights/ryth-chat';
import { surfaces } from '@/ui-elements/tokens';

type NavItem = { name: string; href: string; icon: LucideIcon };

const row = 'flex min-h-[34px] min-w-0 items-center gap-2.5 rounded-sm border-0 bg-transparent px-2.5 py-1 text-left text-[12px] font-medium tracking-normal text-[var(--brutalist-fg)] normal-case hover:bg-[var(--brutalist-bg)] hover:text-[var(--brutalist-fg)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--brutalist-accent)] group-data-[compact=true]/sidebar:justify-center group-data-[compact=true]/sidebar:px-0 max-sm:justify-center max-sm:px-0';
const label = 'min-w-0 truncate text-inherit tracking-normal normal-case group-data-[compact=true]/sidebar:hidden max-sm:hidden';

function NavGroup({ title, items, pathname }: { title: string; items: NavItem[]; pathname: string }) {
  return (
    <section aria-label={title} className="space-y-1">
      <h2 className="m-0 border-0 px-2.5 pb-1 text-[10px] font-semibold tracking-widest text-[var(--brutalist-fg)] opacity-70 group-data-[compact=true]/sidebar:hidden max-sm:hidden">{title}</h2>
      <ul className="space-y-0.5">
        {items.map(({ name, href, icon: Icon }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
          return (
            <li key={href}>
              <Link
                to={href}
                title={name}
                aria-label={name}
                aria-current={active ? 'page' : undefined}
                className={`${row} aria-[current=page]:bg-[color-mix(in_srgb,var(--brutalist-accent)_16%,transparent)] aria-[current=page]:font-bold`}
              >
                <Icon size={16} className={active ? 'shrink-0 text-[var(--brutalist-accent)]' : 'shrink-0'} aria-hidden="true" />
                <span className={label}>{name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Sidebar() {
  const intl = useIntl();
  const { pathname } = useLocation();
  const { isPrivileged, user } = useCurrentUser();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sidebar-collapsed') === '1');
  const collapseLabel = collapsed
    ? intl.formatMessage({ defaultMessage: 'Expand sidebar' })
    : intl.formatMessage({ defaultMessage: 'Collapse sidebar' });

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
  const accountNavigation = [
    { name: intl.formatMessage({ defaultMessage: 'Profile' }), href: '/profile', icon: UserCircle },
    { name: intl.formatMessage({ defaultMessage: 'Organization' }), href: '/organization', icon: Building2 },
    { name: intl.formatMessage({ defaultMessage: 'Settings' }), href: '/settings', icon: Settings },
  ];

  const navItems = navigation.filter(({ href }) => isPrivileged || isAllowedForUser(href));
  const accountItems = accountNavigation.filter(({ href }) => isPrivileged || isAllowedForUser(href));

  return (
    <aside
      aria-label={intl.formatMessage({ defaultMessage: 'Sidebar' })}
      data-compact={collapsed}
      className={`group/sidebar flex min-h-0 shrink-0 flex-col gap-3 border-r p-2.5 motion-safe:transition-[width] motion-safe:duration-200 max-sm:w-[48px] max-sm:px-1.5 ${collapsed ? 'w-[56px] px-1.5' : 'w-[226px]'}`}
      style={surfaces.panel}
    >
      <div className="flex shrink-0 items-center justify-between gap-1 group-data-[compact=true]/sidebar:justify-center max-sm:hidden">
        <Link to="/" className={`${row} min-h-10 group-data-[compact=true]/sidebar:hidden`}>
          <span className="text-[14px] font-bold tracking-tight">Aeryth</span>
        </Link>
        <button
          type="button"
          title={collapseLabel}
          aria-label={collapseLabel}
          onClick={() => {
            setCollapsed(!collapsed);
            localStorage.setItem('sidebar-collapsed', collapsed ? '0' : '1');
          }}
          className={`${row} size-[34px] shrink-0 justify-center px-0`}
        >
          {collapsed ? <PanelLeftOpen size={16} aria-hidden="true" /> : <PanelLeftClose size={16} aria-hidden="true" />}
        </button>
      </div>

      <div className="shrink-0 space-y-0.5 border-y py-2 max-sm:border-t-0 max-sm:pt-0">
        <SidebarSearch items={[...navItems, ...accountItems]} rowClassName={row} labelClassName={label} />
        <RythChat key={user?.id} isPrivileged={isPrivileged} rowClassName={row} labelClassName={label} />
      </div>

      <nav aria-label={intl.formatMessage({ defaultMessage: 'Main navigation' })} className="min-h-0 flex-1 space-y-4 overflow-y-auto">
        <NavGroup title={intl.formatMessage({ defaultMessage: 'Workspace' })} items={navItems} pathname={pathname} />
        <NavGroup title={intl.formatMessage({ defaultMessage: 'ACCOUNT' })} items={accountItems} pathname={pathname} />
      </nav>

      <footer className="shrink-0 border-t pt-2">
        <SidebarAccount rowClassName={row} labelClassName={label} />
      </footer>
    </aside>
  );
}
