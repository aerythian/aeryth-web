import { ChevronsUpDown, Languages, LogOut, Monitor, Moon, Sun, UserRound } from 'lucide-react';
import { useIntl } from 'react-intl';
import { Link } from 'react-router-dom';
import { useCurrentUser } from '@/app/auth/use-current-user';
import { useLogout } from '@/app/hooks/use-auth';
import { useLocale } from '@/app/i18n/locale-context';
import { useTheme } from '@/app/theme/theme-provider';
import { UserAvatar } from '@/ui-elements/common/user-avatar';
import { surfaces } from '@/ui-elements/tokens';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/ui-elements/ui/dropdown-menu';

const menuRow = 'min-h-[34px] gap-2 rounded-sm px-2.5 text-[12px] focus:bg-[var(--brutalist-grid)] focus:text-[var(--brutalist-fg)]';

export function SidebarAccount({ rowClassName, labelClassName }: { rowClassName: string; labelClassName: string }) {
  const intl = useIntl();
  const { user, role } = useCurrentUser();
  const { locale, setLocale } = useLocale();
  const { mode, cycle } = useTheme();
  const logout = useLogout();
  const name = [user?.firstName?.trim(), user?.lastName?.trim()].filter(Boolean).join(' ')
    || user?.email.split('@')[0]
    || intl.formatMessage({ defaultMessage: 'GUEST USER' });
  const accountLabel = intl.formatMessage({ defaultMessage: 'Account settings for {name}' }, { name });
  const ThemeIcon = mode === 'light' ? Sun : mode === 'dark' ? Moon : Monitor;
  const theme = mode === 'light'
    ? intl.formatMessage({ defaultMessage: 'LIGHT' })
    : mode === 'dark'
      ? intl.formatMessage({ defaultMessage: 'DARK' })
      : intl.formatMessage({ defaultMessage: 'AUTO' });
  const nextLocale = locale === 'en' ? 'fr' : 'en';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        className={`${rowClassName} min-h-[44px] w-full`}
        title={accountLabel}
        aria-label={accountLabel}
      >
        <UserAvatar name={name} className="size-[28px] shrink-0" />
        <span className={`${labelClassName} flex-1`}>
          <span className="block truncate text-[12px] font-semibold tracking-normal normal-case">{name}</span>
          <span className="block truncate text-[10px] tracking-normal normal-case opacity-75">{user?.email}</span>
        </span>
        <ChevronsUpDown size={13} className={`${labelClassName} shrink-0 opacity-70`} aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" sideOffset={7} className="w-[230px] max-w-[calc(100vw-16px)] rounded-sm border" style={surfaces.field}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate px-2.5 py-2 text-[12px] text-[var(--brutalist-fg)]">
            {name}{role ? ` · ${role.toUpperCase()}` : ''}
            {user?.email && <span className="block truncate text-[11px] tracking-normal normal-case opacity-75">{user.email}</span>}
          </DropdownMenuLabel>
          <DropdownMenuItem className={menuRow} render={<Link to="/profile" className="border-0" />}>
            <UserRound aria-hidden="true" />
            {intl.formatMessage({ defaultMessage: 'Profile' })}
          </DropdownMenuItem>
          <DropdownMenuItem className={menuRow} onClick={cycle} closeOnClick={false}>
            <ThemeIcon aria-hidden="true" />
            {intl.formatMessage({ defaultMessage: 'Theme' })}
            <span className="ml-auto tracking-normal opacity-75">{theme}</span>
          </DropdownMenuItem>
          <DropdownMenuItem className={menuRow} onClick={() => setLocale(nextLocale)} closeOnClick={false}>
            <Languages aria-hidden="true" />
            {intl.formatMessage({ defaultMessage: 'Language' })}
            <span className="ml-auto tracking-normal opacity-75">{locale.toUpperCase()}</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className={menuRow} onClick={() => logout.mutate()} disabled={logout.isPending}>
          <LogOut aria-hidden="true" />
          {intl.formatMessage({ defaultMessage: 'LOGOUT' })}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
