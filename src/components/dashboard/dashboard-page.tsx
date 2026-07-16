import { useEffect } from 'react';
import { KpiCards } from '@/components/dashboard/kpi-cards';
import { UsageChart } from '@/components/dashboard/usage-chart';
import { ModelDistribution } from '@/components/dashboard/model-distribution';
import { TopUsersTable } from '@/components/dashboard/top-users-table';
import { MyModels } from '@/components/dashboard/my-models';
import { MyRisk } from '@/components/dashboard/my-risk';
import { TeamFilterProvider, TeamFilterBar } from '@/components/dashboard/team-filter';
import { AeryLogo } from '@/ui-elements/common/aery-logo';
import { Button, useToast } from '@/ui-elements';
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
  const toast = useToast();

  // DEMO: fire all four variants on mount so they're all visible (remove when done).
  useEffect(() => {
    toast.success(intl.formatMessage({ defaultMessage: 'Workspace created' }), {
      description: intl.formatMessage({ defaultMessage: 'aeryth-demo is ready to ingest events.' }),
      duration: Infinity,
    });
    toast.error(intl.formatMessage({ defaultMessage: 'Save failed' }), {
      description: intl.formatMessage({ defaultMessage: '401 Unauthorized — session expired.' }),
      duration: Infinity,
    });
    toast.warning(intl.formatMessage({ defaultMessage: 'Approaching quota' }), {
      description: intl.formatMessage({ defaultMessage: '92% of your monthly token limit used.' }),
      duration: Infinity,
    });
    toast.info(intl.formatMessage({ defaultMessage: 'New model available' }), {
      description: intl.formatMessage({ defaultMessage: 'gemma-4-31b is now in the catalog.' }),
      duration: Infinity,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="overflow-x-hidden w-full max-w-full">
      {/* HERO */}
      <div className="w-full py-20 md:py-28 px-6">
        <div className="max-w-4xl mx-auto">
          <h1
            className="text-5xl md:text-6xl font-bold tracking-tight mb-3 flex items-center gap-4"
            style={{ color: 'var(--brutalist-fg)' }}
          >
            <AeryLogo size={72} />
            Aery
          </h1>
          <p className="text-lg md:text-xl font-light tracking-wide mb-8" style={{ color: 'var(--brutalist-muted)' }}>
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
          {/* Team filter bar hides itself for regular users. */}
          <TeamFilterBar />

          {/* TOAST DEMO — fires a notification in the top-right corner (remove when done). */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
              {intl.formatMessage({ defaultMessage: 'TOAST DEMO' })}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                toast.success(intl.formatMessage({ defaultMessage: 'Workspace created' }), {
                  description: intl.formatMessage({ defaultMessage: 'aeryth-demo is ready to ingest events.' }),
                })
              }
            >
              {intl.formatMessage({ defaultMessage: 'Success' })}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                toast.error(intl.formatMessage({ defaultMessage: 'Save failed' }), {
                  description: intl.formatMessage({ defaultMessage: '401 Unauthorized — session expired.' }),
                })
              }
            >
              {intl.formatMessage({ defaultMessage: 'Error' })}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                toast.warning(intl.formatMessage({ defaultMessage: 'Approaching quota' }), {
                  description: intl.formatMessage({ defaultMessage: '92% of your monthly token limit used.' }),
                })
              }
            >
              {intl.formatMessage({ defaultMessage: 'Warning' })}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                toast.info(intl.formatMessage({ defaultMessage: 'New model available' }), {
                  description: intl.formatMessage({ defaultMessage: 'gemma-4-31b is now in the catalog.' }),
                })
              }
            >
              {intl.formatMessage({ defaultMessage: 'Info' })}
            </Button>
          </div>
        </div>
      </div>

      {/* KPIs + CHARTS (scoped to the team filter — or to the user themselves) */}
      <div className="px-6 pb-24">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 auto-rows-max">
            <div className="lg:col-span-1 h-fit sticky top-32">
              <div
                className="border p-6"
                style={{ backgroundColor: 'var(--brutalist-bg)', borderColor: 'var(--brutalist-border)' }}
              >
                <h2 className="text-sm font-bold tracking-widest mb-6" style={{ color: 'var(--brutalist-muted)' }}>
                  {isUser
                    ? intl.formatMessage({ defaultMessage: 'MY METRICS' })
                    : intl.formatMessage({ defaultMessage: 'KEY METRICS' })}
                </h2>
                <KpiCards />
              </div>
            </div>
            <div className="lg:col-span-2 space-y-8">
              <UsageChart />
              <ModelDistribution />
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM — personal view for users, org-wide leaderboard for admins/DPOs */}
      <div className="px-6 pb-24">
        <div className="max-w-7xl mx-auto">
          {isUser ? (
            <>
              <h2 className="text-3xl font-bold tracking-tight mb-12" style={{ color: 'var(--brutalist-fg)' }}>
                {intl.formatMessage({ defaultMessage: 'My Activity' })}
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <MyModels />
                <MyRisk />
              </div>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold tracking-tight mb-12" style={{ color: 'var(--brutalist-fg)' }}>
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
