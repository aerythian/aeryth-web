import { KpiCards } from '@/components/dashboard/kpi-cards';
import { UsageChart } from '@/components/dashboard/usage-chart';
import { ModelDistribution } from '@/components/dashboard/model-distribution';
import { ActivityBreakdowns } from '@/components/dashboard/activity-breakdowns';
import { DashboardAssistant } from '@/components/dashboard/dashboard-assistant';
import { MyModels } from '@/components/dashboard/my-models';
import { MyRisk } from '@/components/dashboard/my-risk';
import { TeamFilterProvider, TeamFilterBar } from '@/components/dashboard/team-filter';
import { LayoutDashboard } from 'lucide-react';
import { useCurrentUser } from '@/app/auth/use-current-user';
import { useIntl } from 'react-intl';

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

      <DashboardAssistant isPrivileged={isPrivileged} />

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
