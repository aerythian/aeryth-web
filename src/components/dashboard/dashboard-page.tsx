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
      <section className="min-h-[46vh] border-b px-6 py-12 md:px-10 md:py-16 lg:px-14 lg:py-20">
        <div className="mx-auto max-w-[1480px]">
          <div className="mb-10 flex items-center justify-between border-b pb-3 font-mono text-[9px] tracking-[0.18em] text-[var(--brutalist-muted)]">
            <span>00 / 01</span>
            <span>
              {isUser
                ? `${intl.formatMessage({ defaultMessage: 'Personal' })} / ${intl.formatMessage({ defaultMessage: 'Scope' })}`
                : intl.formatMessage({ defaultMessage: 'Organization scope' })}
            </span>
          </div>
          <h1
            className="mb-5 flex items-start gap-4 text-[clamp(4rem,12vw,11rem)] font-semibold leading-[0.78] tracking-[-0.075em]"
            style={{ color: 'var(--brutalist-fg)' }}
          >
            <AeryLogo size={42} />
            AERYTH
          </h1>
          <p
            className="max-w-3xl text-xl font-normal leading-snug md:text-3xl"
            style={{ color: 'var(--brutalist-muted)' }}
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
          <div className="mt-10 border-t pt-5">
            <TeamFilterBar />
          </div>
        </div>
      </section>

      <section className="px-6 py-12 md:px-10 lg:px-14 lg:py-16">
        <div className="mx-auto max-w-[1480px]">
          <div className="grid grid-cols-1 border border-b-0 lg:grid-cols-12">
            <div className="border-b lg:col-span-4 lg:border-r">
              <div
                className="h-full p-6 md:p-8"
                style={{ backgroundColor: 'var(--brutalist-bg)', borderColor: 'var(--brutalist-border)' }}
              >
                <div className="mb-10 flex items-baseline justify-between border-b pb-3">
                  <h2
                    className="border-0 p-0 text-2xl font-semibold tracking-tight"
                    style={{ color: 'var(--brutalist-fg)' }}
                  >
                    {isUser
                      ? intl.formatMessage({ defaultMessage: 'MY METRICS' })
                      : intl.formatMessage({ defaultMessage: 'KEY METRICS' })}
                  </h2>
                  <span className="font-mono text-[9px] tracking-[0.14em] text-[var(--brutalist-muted)]">
                    30 / 30
                  </span>
                </div>
                <KpiCards />
              </div>
            </div>
            <div className="lg:col-span-8 [&>*]:border-x-0 [&>*]:border-t-0 [&>*]:shadow-none">
              <UsageChart />
              <ModelDistribution />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t px-6 py-16 md:px-10 lg:px-14 lg:py-24">
        <div className="mx-auto max-w-[1480px]">
          {isUser ? (
            <>
              <h2
                className="mb-12 border-0 p-0 text-[clamp(2.5rem,6vw,6rem)] font-semibold tracking-[-0.055em]"
                style={{ color: 'var(--brutalist-fg)' }}
              >
                {intl.formatMessage({ defaultMessage: 'My Activity' })}
              </h2>
              <div className="grid grid-cols-1 border lg:grid-cols-2 [&>*]:border-0 [&>*:first-child]:border-b lg:[&>*:first-child]:border-b-0 lg:[&>*:first-child]:border-r">
                <MyModels />
                <MyRisk />
              </div>
            </>
          ) : (
            <>
              <h2
                className="mb-12 border-0 p-0 text-[clamp(2.5rem,6vw,6rem)] font-semibold tracking-[-0.055em]"
                style={{ color: 'var(--brutalist-fg)' }}
              >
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
