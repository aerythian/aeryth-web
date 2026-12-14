import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { defineMessages, useIntl } from 'react-intl';
import type { GatewayActivityReport, GatewayOutcome } from '@/app/api/gateway';
import { Badge, Card, Metric, colors } from '@/ui-elements';

const outcomeLabels = defineMessages({
  allowed: { defaultMessage: 'Primary route' },
  rerouted: { defaultMessage: 'Fallback route' },
  blocked: { defaultMessage: 'Blocked' },
  failed: { defaultMessage: 'Failed' },
});
const outcomeColors: Record<GatewayOutcome, string> = { allowed: '#7966a9', rerouted: '#509879', blocked: '#a06769', failed: '#a58652' };

export function GatewayActivity({ report, connectors, days, onDays }: {
  report?: GatewayActivityReport;
  connectors: Map<string, string>;
  days: number;
  onDays: (days: number) => void;
}) {
  const intl = useIntl();
  const value = (count?: number) => count === undefined ? '—' : intl.formatNumber(count);
  const maximum = report?.targets[0]?.requests || 1;

  return (
    <section className="space-y-3">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 border-0 p-0 text-xl font-bold">{intl.formatMessage({ defaultMessage: 'Live routing activity' })}</h2>
        <select value={days} onChange={(event) => onDays(Number(event.target.value))} aria-label={intl.formatMessage({ defaultMessage: 'Routing activity period' })}>
          {[7, 14, 30].map((value) => <option key={value} value={value}>{intl.formatMessage({ defaultMessage: 'Last {days, number} days' }, { days: value })}</option>)}
        </select>
      </header>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Metric label={intl.formatMessage({ defaultMessage: 'Requests processed' })} value={value(report?.requests)} />
        <Metric label={intl.formatMessage({ defaultMessage: 'People routed' })} value={value(report?.people)} />
        <Metric label={intl.formatMessage(outcomeLabels.rerouted)} value={value(report?.rerouted)} />
        <Metric label={intl.formatMessage(outcomeLabels.blocked)} value={value(report?.blocked)} />
        <Metric label={intl.formatMessage(outcomeLabels.failed)} value={value(report?.failed)} />
      </div>
      <div className="grid items-stretch gap-4 xl:grid-cols-2">
        <Card className="min-w-0" title={intl.formatMessage({ defaultMessage: 'Requests over time' })}>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={214}>
              <BarChart data={report?.daily ?? []}>
                <CartesianGrid vertical={false} stroke={colors.border} strokeDasharray="3 3" />
                <XAxis dataKey="day" tickLine={false} tickFormatter={(day) => intl.formatDate(`${day}T12:00:00Z`, { month: 'short', day: 'numeric' })} />
                <YAxis allowDecimals={false} tickLine={false} />
                <Tooltip contentStyle={{ background: colors.bg, color: colors.fg, borderColor: colors.border }} />
                {(Object.keys(outcomeLabels) as GatewayOutcome[]).map((outcome) => (
                  <Bar name={intl.formatMessage(outcomeLabels[outcome])} key={outcome} dataKey={outcome} stackId="routes" fill={outcomeColors[outcome]} isAnimationActive={false} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="min-w-0" title={intl.formatMessage({ defaultMessage: 'Traffic by destination' })}>
          <div className="space-y-3 p-4">
            {report?.targets.length ? report.targets.map((target) => (
              <div key={`${target.connector}/${target.model}`} className="space-y-1.5">
                <div className="flex justify-between gap-3 text-xs">
                  <span className="min-w-0 break-words normal-case">{connectors.get(target.connector) ?? target.connector} · {target.model}</span>
                  <strong className="shrink-0">{value(target.requests)} {intl.formatMessage({ defaultMessage: 'Requests' })} · {value(target.people)} {intl.formatMessage({ defaultMessage: 'Users' })}</strong>
                </div>
                <div className="h-1.5" style={{ background: colors.grid }} aria-hidden="true">
                  <div className="h-full" style={{ width: `${target.requests / maximum * 100}%`, background: colors.accent }} />
                </div>
              </div>
            )) : <p className="text-sm normal-case">{intl.formatMessage({ defaultMessage: 'No routed requests in this period.' })}</p>}
          </div>
        </Card>
      </div>
      {Boolean(report?.recent.length) && (
        <Card title={intl.formatMessage({ defaultMessage: 'Recent gateway requests' })}>
          <ol className="m-0 list-none divide-y px-4">
            {report?.recent.map((event) => (
              <li key={event.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <Badge>{intl.formatMessage(outcomeLabels[event.outcome])}</Badge>
                  <code className="break-all">{event.alias}</code>
                  {event.model && <span className="break-all normal-case">{event.model}</span>}
                </div>
                <span>{event.status} · {intl.formatMessage({ defaultMessage: '{latency, number} ms' }, { latency: event.latencyMs })} · {intl.formatTime(event.createdAt)}</span>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </section>
  );
}
