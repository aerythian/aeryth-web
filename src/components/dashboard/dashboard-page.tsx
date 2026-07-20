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
      {/* MONUMENTAL HERO: an asymmetrical facade, not a centered welcome card. */}
      <section
        className="grid grid-cols-1 lg:grid-cols-12 min-h-[440px] border-b-4"
        style={{ borderColor: 'var(--brutalist-border)' }}
      >
        <div className="lg:col-span-8 p-6 md:p-10 lg:p-12 flex flex-col justify-between architectural-slab">
          <div className="flex items-start justify-between">
            <span className="architectural-index">
              {intl.formatMessage({ defaultMessage: 'AERY / SYSTEM 00' })}
            </span>
            <AeryLogo
              size={82}
              className="[--brutalist-fg:var(--brutalist-inverse)] [--brutalist-accent:var(--brutalist-inverse)]"
            />
          </div>
          <h1 className="text-[clamp(5rem,13vw,12rem)] leading-[0.7] tracking-[-0.12em] mt-20">AERY</h1>
        </div>
        <div
          className="lg:col-span-4 flex flex-col justify-between border-l-0 lg:border-l-4"
          style={{ borderColor: 'var(--brutalist-border)' }}
        >
          <div className="p-6 md:p-10">
            <div className="architectural-index mb-14" style={{ color: 'var(--brutalist-muted)' }}>
              00 / —
            </div>
            <p
              className="text-lg md:text-2xl font-bold tracking-[-0.03em] leading-tight normal-case"
              style={{ color: 'var(--brutalist-fg)' }}
            >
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
            className="border-t-4 p-6"
            style={{ borderColor: 'var(--brutalist-border)', background: 'var(--brutalist-grid)' }}
          >
            <TeamFilterBar />
          </div>
        </div>
      </section>

      {/* KPI column acts as a concrete pier beside wide data spans. */}
      <section
        className="grid grid-cols-1 xl:grid-cols-12 border-b-4"
        style={{ borderColor: 'var(--brutalist-border)' }}
      >
        <div
          className="xl:col-span-4 h-fit xl:sticky xl:top-0 border-r-0 xl:border-r-4"
          style={{ borderColor: 'var(--brutalist-border)' }}
        >
          <div className="p-6 md:p-10" style={{ backgroundColor: 'var(--brutalist-bg)' }}>
            <div className="architectural-index mb-10" style={{ color: 'var(--brutalist-muted)' }}>
              01 / —
            </div>
            <h2
              className="text-3xl md:text-5xl font-bold mb-10 border-b-4 pb-5"
              style={{ color: 'var(--brutalist-fg)', borderColor: 'var(--brutalist-border)' }}
            >
              {isUser
                ? intl.formatMessage({ defaultMessage: 'MY METRICS' })
                : intl.formatMessage({ defaultMessage: 'KEY METRICS' })}
            </h2>
            <KpiCards />
          </div>
        </div>
        <div className="xl:col-span-8">
          <div className="p-5 md:p-8 border-b-4" style={{ borderColor: 'var(--brutalist-border)' }}>
            <UsageChart />
          </div>
          <div className="p-5 md:p-8">
            <ModelDistribution />
          </div>
        </div>
      </section>

      {/* BOTTOM — personal view for users, org-wide leaderboard for admins/DPOs */}
      <section className="p-6 md:p-10 lg:p-16 pb-24">
        <div className="max-w-[1600px] ml-0">
          {isUser ? (
            <>
              <div className="architectural-index mb-8" style={{ color: 'var(--brutalist-muted)' }}>
                02 / —
              </div>
              <h2 className="text-5xl md:text-8xl font-bold mb-16 max-w-4xl" style={{ color: 'var(--brutalist-fg)' }}>
                {intl.formatMessage({ defaultMessage: 'My Activity' })}
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 items-start architectural-panel">
                <MyModels />
                <MyRisk />
              </div>
            </>
          ) : (
            <>
              <div className="architectural-index mb-8" style={{ color: 'var(--brutalist-muted)' }}>
                02 / —
              </div>
              <h2 className="text-5xl md:text-8xl font-bold mb-16 max-w-4xl" style={{ color: 'var(--brutalist-fg)' }}>
                {intl.formatMessage({ defaultMessage: 'Active Users' })}
              </h2>
              <TopUsersTable />
            </>
          )}
        </div>
      </section>
    </main>
  );
}
