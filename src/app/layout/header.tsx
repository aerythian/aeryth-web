import { ThemeToggle } from '@/app/theme/theme-toggle';
import { UserAvatar } from '@/ui-elements/common/user-avatar';
import { WorkspaceSwitcher } from '@/app/layout/workspace-switcher';
import { AlertTicker } from '@/components/dashboard/alert-ticker';
import { LogOut, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { authStore } from '@/app/auth/auth-store';
import { useCurrentUser } from '@/app/auth/use-current-user';
import { useNavigate } from 'react-router-dom';
import { useLogout } from '@/app/hooks/use-auth';
import { Button } from '@/ui-elements';
import { LocaleToggle } from '@/app/i18n/locale-toggle';
import { useIntl } from 'react-intl';
import { useDashboardPreferences } from '@/app/preferences/dashboard-preferences';

export function Header() {
  const intl = useIntl();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [user, setUser] = useState<{ firstName: string; lastName: string; email: string; role?: string } | null>(null);
  const { isPrivileged } = useCurrentUser();
  const { showAlerts } = useDashboardPreferences();
  const navigate = useNavigate();
  const logout = useLogout();

  useEffect(() => {
    const currentUser = authStore.getUser();
    if (currentUser) {
      setUser(currentUser);
    }
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    logout.mutate();
  };

  const displayName = user
    ? `${user.firstName.toUpperCase()} ${user.lastName.toUpperCase()}`
    : intl.formatMessage({ defaultMessage: 'GUEST USER' });
  const displayEmail = user ? user.email.toUpperCase() : '';
  const role = user?.role?.toLowerCase();
  const roleLabel = role === 'admin' ? 'ADMIN' : role === 'dpo' ? 'DPO' : null;

  return (
    <header
      className="flex h-16 items-center justify-between border-b px-6 gap-4 max-sm:h-auto max-sm:flex-wrap max-sm:gap-2 max-sm:px-3 max-sm:py-2"
      style={{
        backgroundColor: 'var(--brutalist-grid)',
        borderColor: 'var(--brutalist-border)',
      }}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0 h-full max-sm:order-2 max-sm:basis-full max-sm:h-8">
        {isPrivileged && <WorkspaceSwitcher />}
        {isPrivileged && showAlerts && <AlertTicker />}
      </div>

      <div className="flex items-center gap-3 max-sm:ml-auto max-sm:gap-2">
        <LocaleToggle />
        <ThemeToggle />

        <div className="text-right hidden md:block text-xs" style={{ color: 'var(--brutalist-muted)' }}>
          <div className="font-bold tracking-widest">{displayName}</div>
          <div className="tracking-widest">{displayEmail}</div>
        </div>

        <div className="relative">
          <Button variant="ghost" size="sm" onClick={() => setDropdownOpen(!dropdownOpen)}>
            <UserAvatar name={displayName} className="h-5 w-5" />
            {roleLabel && <span className="text-xs font-bold tracking-widest">({roleLabel})</span>}
          </Button>

          {dropdownOpen && (
            <div
              className="absolute right-0 mt-1 w-48 border-2 z-50"
              style={{
                backgroundColor: 'var(--brutalist-grid)',
                borderColor: 'var(--brutalist-border)',
              }}
            >
              <button
                onClick={() => {
                  setDropdownOpen(false);
                  navigate('/profile');
                }}
                className="w-full text-left px-4 py-2 border-b text-xs font-bold tracking-widest hover:bg-[var(--brutalist-accent)] hover:text-[var(--brutalist-bg)] transition-all"
                style={{
                  borderColor: 'var(--brutalist-border)',
                  color: 'var(--brutalist-fg)',
                }}
              >
                <User className="inline mr-2 h-3 w-3" />
                {intl.formatMessage({ defaultMessage: 'PROFILE' })}
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-xs font-bold tracking-widest hover:bg-[var(--brutalist-accent)] hover:text-[var(--brutalist-bg)] transition-all"
                style={{
                  color: 'var(--brutalist-accent)',
                }}
              >
                <LogOut className="inline mr-2 h-3 w-3" />
                {intl.formatMessage({ defaultMessage: 'LOGOUT' })}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
