import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { useUsageEvaluation } from '@/app/hooks/use-analytics';
import { useDashboardPreferences } from '@/app/preferences/dashboard-preferences';
import { useTeamFilter } from '@/components/dashboard/team-filter';
import { card, grid } from '@/ui-elements/brutalist';

const muted = 'var(--brutalist-muted)';
const accent = 'var(--brutalist-accent)';

export function ActivityBreakdowns() {
  const intl = useIntl();
  const { teamId } = useTeamFilter();
  const { days } = useDashboardPreferences();
  const evaluation = useUsageEvaluation(days, teamId ?? '');
  const charts = [
    {
      title: intl.formatMessage({ defaultMessage: 'Requests by workflow' }),
      unit: intl.formatMessage({ defaultMessage: 'Requests' }),
      to: '/evals',
      action: intl.formatMessage({ defaultMessage: 'Open Evals' }),
      color: accent,
      rows: (evaluation.data?.workloads ?? []).flatMap((row) => row.name ? [{ name: row.name, value: row.requests }] : []).slice(0, 5),
    },
    {
      title: intl.formatMessage({ defaultMessage: 'Policy exceptions by destination' }),
      unit: intl.formatMessage({ defaultMessage: 'Policy exceptions' }),
      to: '/risk',
      action: intl.formatMessage({ defaultMessage: 'Open Risk Center' }),
      color: '#a87361',
      rows: (evaluation.data?.domains ?? [])
        .flatMap((row) => row.name && row.exceptions > 0 ? [{ name: row.name, value: row.exceptions }] : [])
        .sort((a, b) => b.value - a.value)
        .slice(0, 5),
    },
  ];

  return charts.map(({ title, unit, to, action, rows, color }) => {
    const max = rows[0]?.value ?? 1;
    return (
      <section key={to} className="min-w-0 overflow-hidden border" style={card}>
        <header className="flex flex-wrap items-start justify-between gap-3 border-b px-4 py-3 sm:px-5" style={grid}>
          <div>
            <h3 className="font-bold">{title}</h3>
            <p className="mt-1 text-xs" style={{ color: muted }}>
              {intl.formatMessage({ defaultMessage: 'Last {days, number} days' }, { days })}
            </p>
          </div>
          <Link to={to} className="inline-flex items-center gap-1.5 text-xs font-bold underline-offset-4 hover:bg-transparent hover:underline" style={{ color: accent }}>
            {action}<ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </header>
        {evaluation.isPending ? (
          <div role="status" className="p-5 text-xs" style={{ color: muted }}>
            {intl.formatMessage({ defaultMessage: 'Loading usage…' })}
          </div>
        ) : evaluation.isError ? (
          <div className="flex justify-between gap-3 p-5 text-xs" style={{ color: muted }}>
            {intl.formatMessage({ defaultMessage: 'Could not load usage.' })}
            <button type="button" className="underline" onClick={() => void evaluation.refetch()}>
              {intl.formatMessage({ defaultMessage: 'Try again' })}
            </button>
          </div>
        ) : rows.length ? (
          <ul aria-label={unit} className="space-y-3 px-4 py-4 sm:px-5">
            {rows.map(({ name, value }) => (
              <li key={name} className="space-y-1.5">
                <div className="flex justify-between gap-3 text-xs">
                  <span className="break-all">{name}</span>
                  <strong>{intl.formatNumber(value)}</strong>
                </div>
                <div className="h-1.5" style={{ backgroundColor: 'var(--brutalist-grid)' }} aria-hidden="true">
                  <div className="h-full" style={{ width: `${value / max * 100}%`, backgroundColor: color }} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-5 text-xs" style={{ color: muted }}>
            {intl.formatMessage({ defaultMessage: 'No activity in this period.' })}
          </p>
        )}
      </section>
    );
  });
}
