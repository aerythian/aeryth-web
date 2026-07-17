import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Database } from 'lucide-react';
import { useUserModels } from '@/app/hooks/use-analytics';
import { useTeamFilter } from './team-filter';
import { useIntl } from 'react-intl';

const FG = 'var(--brutalist-fg)';
const MUTED = 'var(--brutalist-muted)';
const ACCENT = 'var(--brutalist-accent)';
const card = { backgroundColor: 'var(--brutalist-bg)', borderColor: 'var(--brutalist-border)' };
const bar = { backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-border)' };

/** Personal model breakdown (dashboard, user view) — reuses the per-user models endpoint. */
export function MyModels() {
  const intl = useIntl();
  const { userIds } = useTeamFilter();
  const selfId = userIds?.[0] ?? null;
  const { data: models, isLoading } = useUserModels(selfId);

  const data = [...(models ?? [])]
    .sort((a, b) => b.costUsd - a.costUsd)
    .slice(0, 8)
    .reverse()
    .map((m) => ({ ...m, label: m.model.toUpperCase() }));

  return (
    <div className="border-2" style={card}>
      <div className="p-5 border-b-2" style={bar}>
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4" style={{ color: ACCENT }} />
          <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
            {intl.formatMessage({ defaultMessage: 'MY MODELS' })}
          </h2>
        </div>
        <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
          {intl.formatMessage({ defaultMessage: 'The models you use, by spend' })}
        </p>
      </div>
      <div className="p-5">
        {isLoading ? (
          <div className="h-[280px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
        ) : data.length === 0 ? (
          <div className="h-[280px] flex items-center justify-center text-xs tracking-widest" style={{ color: MUTED }}>
            {intl.formatMessage({ defaultMessage: 'NO MODEL USAGE YET' })}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={Math.max(180, data.length * 36)}>
            <BarChart data={data} layout="vertical" margin={{ left: 12, right: 16 }}>
              <XAxis
                type="number"
                stroke={MUTED}
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => intl.formatNumber(value, { style: 'currency', currency: 'USD' })}
              />
              <YAxis
                type="category"
                dataKey="label"
                stroke={MUTED}
                fontSize={10}
                width={140}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: 'var(--brutalist-grid)' }}
                content={({ active, payload }) =>
                  active && payload?.length ? (
                    <div className="border-2 p-3 text-xs" style={{ ...bar, borderColor: ACCENT }}>
                      <div style={{ color: FG }} className="font-bold">
                        {payload[0].payload.label}
                      </div>
                      <div className="font-mono mt-1" style={{ color: ACCENT }}>
                        {intl.formatMessage(
                          {
                            defaultMessage:
                              '{cost} · {calls, plural, one {# call} other {# calls}} · {tokens, plural, one {# token} other {# tokens}}',
                          },
                          {
                            cost: intl.formatNumber(payload[0].payload.costUsd, { style: 'currency', currency: 'USD' }),
                            calls: payload[0].payload.count,
                            tokens: payload[0].payload.tokens,
                          },
                        )}
                      </div>
                    </div>
                  ) : null
                }
              />
              <Bar dataKey="costUsd" fill={ACCENT} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
