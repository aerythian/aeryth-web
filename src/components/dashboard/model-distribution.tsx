import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useAnalyticsSummary } from '@/app/hooks/use-analytics';
import { useTeamFilter } from '@/components/dashboard/team-filter';
import { useIntl } from 'react-intl';

const COLORS = ['#7966a9', '#509879', '#be8a62', '#597db7', '#a2688d', '#a18948'];

export function ModelDistribution() {
  const intl = useIntl();
  const { userIds } = useTeamFilter();
  const { data: summary, isLoading } = useAnalyticsSummary(userIds);

  if (isLoading || !summary) {
    return (
      <div
        className="border overflow-hidden animate-pulse"
        style={{
          backgroundColor: 'var(--brutalist-bg)',
          borderColor: 'var(--brutalist-border)',
          minHeight: '330px',
        }}
      >
        <div
          className="p-6 border-b"
          style={{
            backgroundColor: 'var(--brutalist-grid)',
            borderColor: 'var(--brutalist-border)',
          }}
        >
          <div className="h-6 w-48 bg-gray-300 rounded" />
        </div>
      </div>
    );
  }

  const totalCount = summary.byModel.reduce((sum, m) => sum + m.count, 0);
  const top = summary.byModel.slice(0, COLORS.length);
  const rest = summary.byModel.slice(COLORS.length);
  const data = top.map((model, index) => ({
    name: model.model,
    value: model.count,
    color: COLORS[index % COLORS.length],
    percentage: totalCount > 0 ? model.count / totalCount : 0,
    costUsd: model.costUsd,
  }));
  if (rest.length > 0) {
    const value = rest.reduce((sum, model) => sum + model.count, 0);
    data.push({
      name: intl.formatMessage({ defaultMessage: 'Other models ({count, number})' }, { count: rest.length }),
      color: 'var(--brutalist-border)',
      value,
      percentage: totalCount > 0 ? value / totalCount : 0,
      costUsd: rest.reduce((sum, model) => sum + model.costUsd, 0),
    });
  }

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
          {intl.formatMessage({ defaultMessage: 'Model Distribution' })}
        </h3>
        <p className="text-xs tracking-widest mt-1" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({ defaultMessage: 'Requests by AI model' })}
        </p>
      </div>

      <div className="grid items-center gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius="52%"
              outerRadius="82%"
              paddingAngle={2}
              dataKey="value"
              isAnimationActive={false}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="var(--brutalist-bg)" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div
                      className="border p-3 text-xs"
                      style={{
                        backgroundColor: 'var(--brutalist-grid)',
                        borderColor: 'var(--brutalist-accent)',
                      }}
                    >
                      <div style={{ color: 'var(--brutalist-fg)' }} className="font-semibold">
                        {payload[0].name}
                      </div>
                      <div style={{ color: 'var(--brutalist-accent)' }} className="font-mono mt-1">
                        {intl.formatMessage(
                          { defaultMessage: '{count, plural, one {# request} other {# requests}}' },
                          { count: Number(payload[0].value ?? 0) },
                        )}
                      </div>
                      <div style={{ color: 'var(--brutalist-muted)' }} className="text-9px mt-1">
                        {intl.formatMessage(
                          { defaultMessage: '{percentage} of total' },
                          {
                            percentage: intl.formatNumber(payload[0].payload.percentage, {
                              style: 'percent',
                              maximumFractionDigits: 1,
                            }),
                          },
                        )}
                      </div>
                      <div style={{ color: 'var(--brutalist-muted)' }} className="text-9px mt-1">
                        {intl.formatMessage(
                          { defaultMessage: '{cost} cost' },
                          {
                            cost: intl.formatNumber(payload[0].payload.costUsd ?? 0, {
                              style: 'currency',
                              currency: 'USD',
                            }),
                          },
                        )}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <ul className="m-0 list-none space-y-2 p-0">
          {data.map((item) => (
            <li key={item.name} className="flex items-center justify-between gap-2 text-xs">
              <span className="flex min-w-0 items-center gap-2 break-all">
                <span className="h-2.5 w-2.5 shrink-0" style={{ backgroundColor: item.color }} />
                {item.name}
              </span>
              <span className="shrink-0 font-mono">
                {intl.formatNumber(item.percentage, { style: 'percent', maximumFractionDigits: 1 })}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
