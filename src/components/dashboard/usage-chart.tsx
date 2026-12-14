import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAnalyticsTimeseries } from '@/app/hooks/use-analytics';
import { useTeamFilter } from '@/components/dashboard/team-filter';
import { useIntl } from 'react-intl';
import { useDashboardPreferences } from '@/app/preferences/dashboard-preferences';

export function UsageChart() {
  const intl = useIntl();
  const { userIds } = useTeamFilter();
  const { days } = useDashboardPreferences();
  const { data: timeseries, isLoading } = useAnalyticsTimeseries(days, userIds);

  const data = (timeseries ?? []).map((point) => ({
    ...point,
    label: intl.formatDate(point.date, { month: 'short', day: 'numeric' }),
  }));

  return (
    <div
      className="border overflow-hidden transition-all duration-500 hover:shadow-lg"
      style={{
        backgroundColor: 'var(--brutalist-bg)',
        borderColor: 'var(--brutalist-border)',
      }}
    >
      <div
        className="p-6 border-b"
        style={{
          backgroundColor: 'var(--brutalist-grid)',
          borderColor: 'var(--brutalist-border)',
        }}
      >
        <h3 className="text-lg font-bold tracking-tight" style={{ color: 'var(--brutalist-fg)' }}>
          {intl.formatMessage({ defaultMessage: 'Usage Trend' })}
        </h3>
        <p className="text-xs tracking-widest mt-1" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({ defaultMessage: 'Events per day over the last {days, number} days' }, { days })}
        </p>
      </div>

      {isLoading ? (
        <div className="p-6 animate-pulse" style={{ minHeight: '300px' }}>
          <div className="h-full w-full" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
        </div>
      ) : data.length === 0 ? (
        <div className="p-6 flex items-center justify-center" style={{ minHeight: '300px' }}>
          <p className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
            {intl.formatMessage({ defaultMessage: 'NO USAGE DATA YET' })}
          </p>
        </div>
      ) : (
        <div className="p-6">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9b7fc9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#9b7fc9" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--brutalist-border)"
                vertical={false}
                strokeOpacity={1}
              />
              <XAxis
                dataKey="label"
                stroke="var(--brutalist-muted)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                dy={10}
                minTickGap={24}
              />
              <YAxis
                stroke="var(--brutalist-muted)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                dx={-10}
                allowDecimals={false}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const point = payload[0].payload;
                    return (
                      <div
                        className="border p-3 text-xs"
                        style={{
                          backgroundColor: 'var(--brutalist-grid)',
                          borderColor: 'var(--brutalist-accent)',
                        }}
                      >
                        <div style={{ color: 'var(--brutalist-fg)' }} className="font-semibold">
                          {point.label}
                        </div>
                        <div style={{ color: 'var(--brutalist-accent)' }} className="font-mono mt-1">
                          {intl.formatMessage(
                            { defaultMessage: '{count, plural, one {# event} other {# events}}' },
                            { count: point.eventCount },
                          )}
                        </div>
                        <div style={{ color: 'var(--brutalist-muted)' }} className="font-mono mt-1">
                          {intl.formatMessage(
                            { defaultMessage: '{cost} · {tokens, plural, one {# token} other {# tokens}}' },
                            {
                              cost: intl.formatNumber(point.costUsd, { style: 'currency', currency: 'USD' }),
                              tokens: point.tokens,
                            },
                          )}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="eventCount"
                stroke="#9b7fc9"
                fill="url(#colorEvents)"
                strokeWidth={2}
                isAnimationActive={false}
                dot={false}
                activeDot={{
                  r: 4,
                  fill: '#9b7fc9',
                  stroke: 'var(--brutalist-bg)',
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
