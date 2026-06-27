import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Database,
  FolderKanban,
  Key,
  LayoutDashboard,
  MessageSquare,
  ShieldAlert,
  Sparkles,
  UserCircle,
  Users,
  Zap,
} from 'lucide-react';
import { Logo, colors } from '@/design-system';
import { useCurrentUser } from '@/features/auth/hooks/use-auth';
import { USER_ALLOWED_PATHS } from '@/shared/routing/role-route';

type NavItem = { name: string; href: string; icon: typeof LayoutDashboard };

const navigation: NavItem[] = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Workspaces', href: '/workspaces', icon: FolderKanban },
  { name: 'Users', href: '/users', icon: Users },
  { name: 'Models', href: '/models', icon: Database },
  { name: 'Prompts', href: '/prompts', icon: MessageSquare },
  { name: 'Risk', href: '/risk', icon: ShieldAlert },
  { name: 'Insights', href: '/insights', icon: Sparkles },
  { name: 'API Keys', href: '/keys', icon: Key },
];

const orgNavigation: NavItem[] = [
  { name: 'Profile', href: '/profile', icon: UserCircle },
  { name: 'Organization', href: '/organization', icon: Building2 },
  { name: 'Pricing', href: '/pricing', icon: Zap },
];

function SidebarLink({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.href}
      end={item.href === '/'}
      title={collapsed ? item.name : undefined}
      style={({ isActive }) => ({
        backgroundColor: isActive ? colors.accent : colors.bg,
        color: isActive ? colors.bg : colors.muted,
        borderColor: colors.border,
      })}
      className={`flex items-center ${collapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3 border-b text-sm font-medium transition-all duration-100 hover:text-[var(--brutalist-fg)] hover:bg-[var(--brutalist-grid)]`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span className="whitespace-nowrap">{item.name}</span>}
    </NavLink>
  );
}

export function Sidebar() {
  const { isUser } = useCurrentUser();
  const [collapsed, setCollapsed] = useState(false);

  const navItems = isUser ? navigation.filter((i) => USER_ALLOWED_PATHS.has(i.href)) : navigation;
  const orgItems = isUser ? orgNavigation.filter((i) => USER_ALLOWED_PATHS.has(i.href)) : orgNavigation;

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
      style={{ width: collapsed ? '64px' : '240px', backgroundColor: colors.grid, borderColor: colors.border }}
    >
      {/* HEADER */}
      <div className="h-16 flex items-center px-4 border-b" style={{ backgroundColor: colors.bg, borderColor: colors.border }}>
        <NavLink
          to="/"
          title="Aeryth"
          className={`flex items-center gap-2 font-bold text-lg ${collapsed ? 'justify-center w-full' : ''}`}
          style={{ borderBottom: 'none', backgroundColor: 'transparent', color: colors.fg }}
        >
          <Logo size={collapsed ? 30 : 44} />
          {!collapsed && <span style={{ color: colors.fg }}>Aeryth</span>}
        </NavLink>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 overflow-y-auto" style={{ backgroundColor: colors.bg }}>
        {navItems.map((item) => (
          <SidebarLink key={item.name} item={item} collapsed={collapsed} />
        ))}

        <div
          className="px-4 py-2 border-y text-[9px] font-bold tracking-widest text-center"
          style={{ backgroundColor: colors.grid, borderColor: colors.border, color: colors.muted }}
        >
          {collapsed ? '•••' : 'ACCOUNT'}
        </div>
        {orgItems.map((item) => (
          <SidebarLink key={item.name} item={item} collapsed={collapsed} />
        ))}
      </nav>

      {/* COLLAPSE TOGGLE */}
      <button
        onClick={toggle}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="flex items-center justify-center gap-2 p-4 border-t text-[9px] font-bold tracking-widest transition-colors hover:text-[var(--brutalist-fg)]"
        style={{ backgroundColor: colors.grid, borderColor: colors.border, color: colors.muted }}
      >
        {collapsed ? (
          <ChevronRight className="h-4 w-4 shrink-0" />
        ) : (
          <>
            <ChevronLeft className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">COLLAPSE</span>
          </>
        )}
      </button>
    </div>
  );
}
