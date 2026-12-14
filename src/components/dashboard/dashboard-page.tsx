import { KpiCards } from '@/components/dashboard/kpi-cards';
import { UsageChart } from '@/components/dashboard/usage-chart';
import { ModelDistribution } from '@/components/dashboard/model-distribution';
import { ActivityBreakdowns } from '@/components/dashboard/activity-breakdowns';
import { DashboardAssistant } from '@/components/dashboard/dashboard-assistant';
import { MyModels } from '@/components/dashboard/my-models';
import { MyRisk } from '@/components/dashboard/my-risk';
import { TeamFilterProvider, TeamFilterBar } from '@/components/dashboard/team-filter';
import { ArrowUpRight, Box, ChartNoAxesCombined, FolderKanban, KeyRound, LayoutDashboard, Network, Settings, ShieldCheck, TestTubeDiagonal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCurrentUser } from '@/app/auth/use-current-user';
import { useIntl } from 'react-intl';
import { card, grid } from '@/ui-elements/brutalist';

const muted = 'var(--brutalist-muted)';
const accent = 'var(--brutalist-accent)';

export function DashboardPage() {
  return (
    <TeamFilterProvider>
      <DashboardInner />
    </TeamFilterProvider>
  );
}

function DashboardInner() {
  const intl = useIntl();
  const { isPrivileged } = useCurrentUser();

  return (
    <div className="mx-auto w-full max-w-[1536px] space-y-5 pb-6">
      <header>
        <h1 className="m-0 flex items-center gap-3 border-0 p-0 text-3xl font-bold tracking-tight">
          <LayoutDashboard className="size-7 shrink-0" style={{ color: accent }} aria-hidden="true" />
          {intl.formatMessage({ defaultMessage: 'Dashboard' })}
        </h1>
      </header>

      <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <DashboardAssistant isPrivileged={isPrivileged} />
        <DashboardShortcuts isPrivileged={isPrivileged} />
      </div>

      <section aria-labelledby="dashboard-overview" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="dashboard-overview" className="text-xl font-bold tracking-tight">
            {isPrivileged
              ? intl.formatMessage({ defaultMessage: 'Usage overview' })
              : intl.formatMessage({ defaultMessage: 'My Activity' })}
          </h2>
          <TeamFilterBar />
        </div>
        <KpiCards />
        <div className="grid items-stretch gap-4 lg:grid-cols-2">
          <UsageChart />
          <ModelDistribution />
          {isPrivileged ? <ActivityBreakdowns /> : <><MyModels /><MyRisk /></>}
        </div>
      </section>
    </div>
  );
}

function DashboardShortcuts({ isPrivileged }: { isPrivileged: boolean }) {
  const intl = useIntl();
  const shortcuts = [
    { to: '/workspaces', icon: FolderKanban, privileged: true, label: intl.formatMessage({ defaultMessage: 'Workspaces' }), detail: intl.formatMessage({ defaultMessage: 'Teams and people' }) },
    { to: '/models', icon: ChartNoAxesCombined, privileged: true, label: intl.formatMessage({ defaultMessage: 'Models' }), detail: intl.formatMessage({ defaultMessage: 'Usage and spend' }) },
    { to: '/risk', icon: ShieldCheck, privileged: true, label: intl.formatMessage({ defaultMessage: 'Risk Center' }), detail: intl.formatMessage({ defaultMessage: 'Review policy exceptions' }) },
    { to: '/evals', icon: TestTubeDiagonal, privileged: true, label: intl.formatMessage({ defaultMessage: 'Evals' }), detail: intl.formatMessage({ defaultMessage: 'Evaluate AI workloads' }) },
    { to: '/gateway', icon: Network, privileged: true, label: intl.formatMessage({ defaultMessage: 'API Gateway' }), detail: intl.formatMessage({ defaultMessage: 'Inspect model routing' }) },
    { to: '/sandboxes', icon: Box, label: intl.formatMessage({ defaultMessage: 'Sandboxes' }), detail: intl.formatMessage({ defaultMessage: 'View runs and logs' }) },
    { to: '/resources', icon: KeyRound, label: intl.formatMessage({ defaultMessage: 'Resources' }), detail: intl.formatMessage({ defaultMessage: 'Keys and devices' }) },
    { to: '/settings', icon: Settings, privileged: true, label: intl.formatMessage({ defaultMessage: 'Settings' }), detail: intl.formatMessage({ defaultMessage: 'Policies and preferences' }) },
  ];

  return (
    <nav aria-labelledby="dashboard-shortcuts" className="min-w-0 border-2 p-3 sm:p-4" style={grid}>
      <h2 id="dashboard-shortcuts" className="mb-3 text-base font-bold">
        {intl.formatMessage({ defaultMessage: 'Quick actions' })}
      </h2>
      <div className="grid grid-cols-2 gap-2">
        {shortcuts.filter(({ privileged }) => !privileged || isPrivileged).map(({ to, icon: Icon, label, detail }) => (
          <Link key={to} to={to} className="min-w-0 border px-2.5 py-2 text-left hover:ring-1 hover:ring-[var(--brutalist-accent)] focus-visible:ring-2 focus-visible:ring-[var(--brutalist-accent)]" style={{ ...card, color: 'var(--brutalist-fg)' }}>
            <div className="flex items-center justify-between gap-2" style={{ color: accent }}>
              <Icon size={16} aria-hidden="true" />
              <ArrowUpRight size={13} aria-hidden="true" />
            </div>
            <p className="mt-1 break-words text-sm font-bold leading-tight">{label}</p>
            <p className="mt-0.5 break-words text-xs leading-tight" style={{ color: muted }}>{detail}</p>
          </Link>
        ))}
      </div>
    </nav>
  );
}
