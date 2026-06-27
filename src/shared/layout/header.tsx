import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import { colors } from '@/design-system';
import { ThemeToggle } from '@/shared/theme/theme-toggle';
import { useCurrentUser, useLogout } from '@/features/auth/hooks/use-auth';

export function Header() {
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const logout = useLogout();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const displayName = user ? `${user.firstName.toUpperCase()} ${user.lastName.toUpperCase()}` : 'GUEST USER';
  const displayEmail = user ? user.email.toUpperCase() : '';
  const role = user?.role?.toLowerCase();
  const roleLabel = role === 'admin' ? 'ADMIN' : role === 'dpo' ? 'DPO' : null;
  const initials = user ? `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase() : '–';

  return (
    <header
      className="flex h-16 items-center justify-between border-b px-6 gap-4"
      style={{ backgroundColor: colors.grid, borderColor: colors.border }}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0 h-full" />

      <div className="flex items-center gap-3">
        <ThemeToggle />

        <div className="text-right hidden md:block text-xs" style={{ color: colors.muted }}>
          <div className="font-bold tracking-widest">{displayName}</div>
          <div className="tracking-widest">{displayEmail}</div>
        </div>

        <div className="relative">
          <button
            onClick={() => setDropdownOpen((o) => !o)}
            className="flex items-center gap-2 px-3 py-2 border-2 transition-all duration-100"
            style={{ backgroundColor: colors.bg, borderColor: colors.border, color: colors.fg }}
          >
            <span className="grid h-5 w-5 place-items-center text-[10px] font-bold" style={{ color: colors.accent }}>
              {initials}
            </span>
            {roleLabel && <span className="text-xs font-bold tracking-widest">({roleLabel})</span>}
          </button>

          {dropdownOpen && (
            <div
              className="absolute right-0 mt-1 w-48 border-2 z-50"
              style={{ backgroundColor: colors.grid, borderColor: colors.border }}
            >
              <button
                onClick={() => {
                  setDropdownOpen(false);
                  navigate('/profile');
                }}
                className="w-full text-left px-4 py-2 border-b text-xs font-bold tracking-widest hover:bg-[var(--brutalist-accent)] hover:text-[var(--brutalist-bg)] transition-all"
                style={{ borderColor: colors.border, color: colors.fg }}
              >
                <User className="inline mr-2 h-3 w-3" />
                PROFILE
              </button>
              <button
                onClick={() => logout.mutate()}
                className="w-full text-left px-4 py-2 text-xs font-bold tracking-widest hover:bg-[var(--brutalist-accent)] hover:text-[var(--brutalist-bg)] transition-all"
                style={{ color: colors.accent }}
              >
                <LogOut className="inline mr-2 h-3 w-3" />
                LOGOUT
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
