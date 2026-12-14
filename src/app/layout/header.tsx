import { WorkspaceSwitcher } from '@/app/layout/workspace-switcher';
import { AlertTicker } from '@/components/dashboard/alert-ticker';
import { useCurrentUser } from '@/app/auth/use-current-user';
import { useDashboardPreferences } from '@/app/preferences/dashboard-preferences';
import { surfaces } from '@/ui-elements/tokens';

export function Header() {
  const { isPrivileged } = useCurrentUser();
  const { showAlerts } = useDashboardPreferences();
  if (!isPrivileged) return null;

  return (
    <header className="flex min-h-14 shrink-0 items-center gap-3 border-b px-6 max-sm:px-3" style={surfaces.panel}>
      <WorkspaceSwitcher />
      {showAlerts && <AlertTicker />}
    </header>
  );
}
