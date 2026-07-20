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

export function Header() {
  const intl = useIntl();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [user, setUser] = useState<{ firstName: string; lastName: string; email: string; role?: string } | null>(null);
  const { isPrivileged } = useCurrentUser();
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
      className="flex h-24 items-stretch justify-between border-b-4 gap-0"
      style={{
        backgroundColor: 'var(--brutalist-fg)',
        color: 'var(--brutalist-inverse)',
        borderColor: 'var(--brutalist-border)',
      }}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0 h-full px-5">
        <span className="architectural-index hidden lg:block" style={{ color: 'var(--brutalist-inverse)' }}>
          {intl.formatMessage({ defaultMessage: 'SYSTEM / 00' })}
        </span>
        {isPrivileged && <WorkspaceSwitcher />}
        {isPrivileged && <AlertTicker />}
      </div>

      <div
        className="flex items-center gap-3 px-4 border-l-4"
        style={{
          backgroundColor: 'var(--brutalist-bg)',
          color: 'var(--brutalist-fg)',
          borderColor: 'var(--brutalist-inverse)',
        }}
      >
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
              className="absolute right-0 mt-1 w-56 border-4 z-50"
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
                className="w-full text-left px-4 py-3 border-b-2 text-xs font-bold tracking-widest hover:bg-[var(--brutalist-fg)] hover:text-[var(--brutalist-inverse)] transition-none"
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
                className="w-full text-left px-4 py-3 text-xs font-bold tracking-widest hover:bg-[var(--brutalist-fg)] hover:text-[var(--brutalist-inverse)] transition-none"
                style={{
                  color: 'var(--brutalist-fg)',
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
