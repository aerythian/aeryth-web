import { KpiCards } from '@/components/dashboard/kpi-cards';
import { UsageChart } from '@/components/dashboard/usage-chart';
import { ModelDistribution } from '@/components/dashboard/model-distribution';
import { TopUsersTable } from '@/components/dashboard/top-users-table';
import { MyModels } from '@/components/dashboard/my-models';
import { MyRisk } from '@/components/dashboard/my-risk';
import { TeamFilterProvider, TeamFilterBar } from '@/components/dashboard/team-filter';
import { AeryLogo } from '@/ui-elements/common/aery-logo';
import { useCurrentUser } from '@/app/auth/use-current-user';
import { useIntl } from 'react-intl';

export function DashboardPage() {
  return (
    <TeamFilterProvider>
      <DashboardInner />
    </TeamFilterProvider>
  );
}

function DashboardInner() {
  const intl = useIntl();
  const { isUser, user } = useCurrentUser();
  const firstName = user?.firstName?.trim();

  return (
    <main className="overflow-x-hidden w-full max-w-full">
      <div className="command-panel mb-3 grid grid-cols-1 lg:grid-cols-[1fr_auto]">
        <div className="p-4 md:p-5">
          <div className="telemetry-label mb-3">
            {intl.formatMessage({ defaultMessage: '// AERYTH OPERATIONS / LIVE OVERVIEW' })}
          </div>
          <h1
            className="text-3xl md:text-5xl font-bold tracking-[-0.08em] mb-2 flex items-center gap-3"
            style={{ color: 'var(--brutalist-fg)' }}
          >
            <AeryLogo size={54} />
            {intl.formatMessage({ defaultMessage: 'CTRL / OVERVIEW' })}
          </h1>
          <p className="text-xs font-light tracking-widest max-w-3xl" style={{ color: 'var(--brutalist-muted)' }}>
            {isUser
              ? intl.formatMessage(
                  {
                    defaultMessage:
                      'Your personal AI usage, spend and exposure{firstName, select, none {} other { — {firstName}}}',
                  },
                  { firstName: firstName ?? 'none' },
                )
              : intl.formatMessage({ defaultMessage: 'Monitor and analyze AI usage across your organization' })}
          </p>
        </div>
        <div
          className="status-hatch min-w-52 border-t lg:border-l lg:border-t-0 p-4 flex flex-col justify-between"
          style={{ borderColor: 'var(--brutalist-border)' }}
        >
          <div className="telemetry-label">{intl.formatMessage({ defaultMessage: 'OBSERVABILITY GRID' })}</div>
          <div className="mt-8 font-mono text-xs tracking-widest">
            <div>
              {intl.formatMessage({ defaultMessage: 'STATUS' })}{' '}
              <strong className="float-right">{intl.formatMessage({ defaultMessage: '[ ONLINE ]' })}</strong>
            </div>
            <div className="mt-2">
              {intl.formatMessage({ defaultMessage: 'WINDOW' })}{' '}
              <strong className="float-right">{intl.formatMessage({ defaultMessage: '30D' })}</strong>
            </div>
            <div className="mt-2">
              {intl.formatMessage({ defaultMessage: 'MODE' })}{' '}
              <strong className="float-right">{intl.formatMessage({ defaultMessage: 'LIVE' })}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="command-panel mb-3 px-3 py-2">
        <TeamFilterBar />
      </div>

      <div className="pb-3">
        <div className="grid grid-cols-1 xl:grid-cols-[280px_1fr] gap-3 auto-rows-max">
          <div className="h-fit xl:sticky xl:top-2">
            <div
              className="command-panel p-3"
              style={{ backgroundColor: 'var(--brutalist-bg)', borderColor: 'var(--brutalist-border)' }}
            >
              <h2 className="text-xs font-bold tracking-widest mb-3 pb-2" style={{ color: 'var(--brutalist-muted)' }}>
                {isUser
                  ? intl.formatMessage({ defaultMessage: 'MY METRICS' })
                  : intl.formatMessage({ defaultMessage: 'KEY METRICS' })}
              </h2>
              <KpiCards />
            </div>
          </div>
          <div className="space-y-3">
            <UsageChart />
            <ModelDistribution />
          </div>
        </div>
      </div>

      <div className="pb-8">
        <div>
          {isUser ? (
            <>
              <h2 className="text-xl font-bold tracking-tight mb-3 border p-3" style={{ color: 'var(--brutalist-fg)' }}>
                {intl.formatMessage({ defaultMessage: 'My Activity' })}
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
                <MyModels />
                <MyRisk />
              </div>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold tracking-tight mb-3 border p-3" style={{ color: 'var(--brutalist-fg)' }}>
                {intl.formatMessage({ defaultMessage: 'Active Users' })}
              </h2>
              <TopUsersTable />
            </>
          )}
        </div>
      </div>
    </main>
  );
}
