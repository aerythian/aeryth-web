import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ClipboardCheck, Database, Globe2, Play, ShieldAlert, Waypoints } from 'lucide-react';
import { defineMessages, useIntl } from 'react-intl';
import { useUsageEvaluation } from '@/app/hooks/use-analytics';
import { useWorkspaces } from '@/app/hooks/use-workspace';
import type { EvaluationRow, UsageEvaluation } from '@/app/api/analytics';
import { Badge, Button, Card, Metric, colors, surfaces } from '@/ui-elements';

const periods = [7, 30, 90];
const tabs = defineMessages({
  models: { defaultMessage: 'Models' },
  workloads: { defaultMessage: 'Workloads' },
  domains: { defaultMessage: 'Destination domains' },
});
type Breakdown = keyof typeof tabs;
const breakdowns: Breakdown[] = ['models', 'workloads', 'domains'];

export function EvaluationPage() {
  const intl = useIntl();
  const [filters, setFilters] = useState({ days: 30, workspaceId: '' });
  const [selection, setSelection] = useState(filters);
  const [breakdown, setBreakdown] = useState<Breakdown>('models');
  const { data: workspaces = [] } = useWorkspaces();
  const report = useUsageEvaluation(selection.days, selection.workspaceId);
  const { hash } = useLocation();
  const allWorkspaces = intl.formatMessage({ defaultMessage: 'All workspaces' });
  const scope = workspaces.find((workspace) => workspace.id === selection.workspaceId)?.name ?? allWorkspaces;

  useEffect(() => {
    if (hash === '#perspectives' && report.data) document.getElementById('perspectives')?.scrollIntoView();
  }, [hash, report.data]);

  function runEvaluation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (filters.days === selection.days && filters.workspaceId === selection.workspaceId) {
      void report.refetch();
      return;
    }
    setSelection(filters);
  }

  return (
    <div className="mx-auto w-full max-w-[1536px] space-y-5">
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <ClipboardCheck className="h-7 w-7 shrink-0" style={{ color: colors.accent }} aria-hidden="true" />
          <h1 className="m-0 border-0 p-0 text-3xl font-bold tracking-tight">
            {intl.formatMessage({ defaultMessage: 'Evals' })}
          </h1>
          <Badge>{intl.formatMessage({ defaultMessage: 'Usage evaluation' })}</Badge>
        </div>
        <p className="mt-2 text-sm" style={{ color: colors.muted }}>
          {intl.formatMessage({
            defaultMessage: 'See where models are used, what they cost, and which usage needs review.',
          })}
        </p>
      </header>

      <Card>
        <form onSubmit={runEvaluation} className="flex flex-wrap items-end gap-3 p-4">
          <div className="min-w-0 flex-1 basis-56 space-y-2">
            <label htmlFor="eval-workspace" className="block text-xs font-bold tracking-widest">
              {intl.formatMessage({ defaultMessage: 'Workspace' })}
            </label>
            <select
              id="eval-workspace"
              value={filters.workspaceId}
              onChange={(event) => setFilters({ ...filters, workspaceId: event.target.value })}
              className="block w-full border-2 px-3 py-2 text-sm"
              style={surfaces.field}
            >
              <option value="">{allWorkspaces}</option>
              {workspaces.map((workspace) => (
                <option key={workspace.id} value={workspace.id}>
                  {workspace.name}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0 flex-1 basis-40 space-y-2">
            <label htmlFor="eval-lookback" className="block text-xs font-bold tracking-widest">
              {intl.formatMessage({ defaultMessage: 'Lookback period' })}
            </label>
            <select
              id="eval-lookback"
              value={filters.days}
              onChange={(event) => setFilters({ ...filters, days: Number(event.target.value) })}
              className="block w-full border-2 px-3 py-2 text-sm"
              style={surfaces.field}
            >
              {periods.map((days) => (
                <option key={days} value={days}>
                  {intl.formatMessage({ defaultMessage: 'Last {days, number} days' }, { days })}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" disabled={report.isFetching}>
            <Play className="h-4 w-4" aria-hidden="true" />
            {report.isFetching
              ? intl.formatMessage({ defaultMessage: 'Evaluating…' })
              : intl.formatMessage({ defaultMessage: 'Run evaluation' })}
          </Button>
        </form>
      </Card>

      {report.isError ? (
        <Card className="p-4">
          <p role="alert" className="m-0 text-sm">
            {intl.formatMessage({ defaultMessage: 'The evaluation could not be loaded. Run it again to retry.' })}
          </p>
        </Card>
      ) : report.isPending ? (
        <Card className="p-4">
          <p role="status" className="m-0 text-sm">
            {intl.formatMessage({ defaultMessage: 'Reading usage and policy observations…' })}
          </p>
        </Card>
      ) : report.data.totals.requests === 0 ? (
        <Card className="p-4">
          <p role="status" className="m-0 text-sm">
            {intl.formatMessage({
              defaultMessage: 'No usage was observed in this scope. Try a longer lookback or another workspace.',
            })}
          </p>
        </Card>
      ) : (
        <>
          <p role="status" className="m-0 text-xs" style={{ color: colors.muted }}>
            {intl.formatMessage(
              { defaultMessage: '{scope} · Last {days, number} days · Observed usage metadata' },
              { scope, days: report.data.days },
            )}
          </p>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Metric
              label={intl.formatMessage({ defaultMessage: 'Requests' })}
              value={intl.formatNumber(report.data.totals.requests)}
              icon={Waypoints}
            />
            <Metric
              label={intl.formatMessage({ defaultMessage: 'Models used' })}
              value={intl.formatNumber(report.data.models.length)}
              icon={Database}
            />
            <Metric
              label={intl.formatMessage({ defaultMessage: 'Destination domains' })}
              value={intl.formatNumber(report.data.domains.length)}
              icon={Globe2}
            />
            <Metric
              label={intl.formatMessage({ defaultMessage: 'Policy exceptions' })}
              value={intl.formatNumber(report.data.totals.exceptions)}
              icon={ShieldAlert}
            />
          </div>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <Recommendations evaluation={report.data} />
            <Card title={intl.formatMessage({ defaultMessage: 'Work domains' })}>
              <div className="space-y-4 p-4">
                {report.data.workspaces.map((row, index) => (
                  <div className="min-w-0 space-y-1.5" key={`${row.name}-${index}`}>
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="min-w-0 break-words font-bold">
                        {row.name ?? intl.formatMessage({ defaultMessage: 'Unattributed' })}
                      </span>
                      <span className="shrink-0 font-mono">{intl.formatNumber(row.requests)}</span>
                    </div>
                    <div className="h-1.5" style={{ backgroundColor: colors.grid }} aria-hidden="true">
                      <div
                        className="h-full"
                        style={{
                          backgroundColor: colors.accent,
                          width: `${(row.requests / report.data.totals.requests) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card title={intl.formatMessage({ defaultMessage: 'Usage breakdown' })}>
            <div
              className="flex flex-wrap gap-2 px-4 pt-4"
              aria-label={intl.formatMessage({ defaultMessage: 'Usage breakdown' })}
              role="group"
            >
              {breakdowns.map((key) => (
                <Button
                  key={key}
                  type="button"
                  size="sm"
                  variant={breakdown === key ? 'accent' : 'ghost'}
                  aria-pressed={breakdown === key}
                  onClick={() => setBreakdown(key)}
                >
                  {intl.formatMessage(tabs[key])}
                </Button>
              ))}
            </div>
            <BreakdownTable rows={report.data[breakdown]} heading={intl.formatMessage(tabs[breakdown])} />
          </Card>
        </>
      )}
    </div>
  );
}

function Recommendations({ evaluation }: { evaluation: UsageEvaluation }) {
  const intl = useIntl();
  const offPolicy = [...evaluation.domains].sort((a, b) => b.exceptions - a.exceptions)[0];
  const sensitive = [...evaluation.workloads].sort((a, b) => b.sensitive - a.sensitive)[0];
  const spend = [...evaluation.models].sort((a, b) => b.costUsd - a.costUsd)[0];
  const track = (count: number) => intl.formatNumber(count);
  const guidance = [
    offPolicy?.name && offPolicy.exceptions > 0
      ? {
          title: intl.formatMessage({ defaultMessage: 'Review off-policy destinations' }),
          evidence: intl.formatMessage(
            { defaultMessage: '{count} policy exceptions went to {domain}.' },
            { count: track(offPolicy.exceptions), domain: offPolicy.name },
          ),
          do: intl.formatMessage({ defaultMessage: 'Move this traffic to an approved model through the gateway.' }),
          avoid: intl.formatMessage({ defaultMessage: 'Avoid sending work data directly to unmanaged destinations.' }),
          to: '/gateway',
          link: intl.formatMessage({ defaultMessage: 'Open API Gateway' }),
        }
      : null,
    sensitive?.name && sensitive.sensitive > 0
      ? {
          title: intl.formatMessage({ defaultMessage: 'Protect flagged workflows' }),
          evidence: intl.formatMessage(
            { defaultMessage: '{count} requests from {workload} had medium or high sensitivity flags.' },
            { count: track(sensitive.sensitive), workload: sensitive.name },
          ),
          do: intl.formatMessage({ defaultMessage: 'Redact sensitive fields and require a private model route.' }),
          avoid: intl.formatMessage({ defaultMessage: 'Avoid public fallbacks for sensitive requests.' }),
          to: '/risk?view=prompts',
          link: intl.formatMessage({ defaultMessage: 'Review prompt flags' }),
        }
      : null,
    spend?.name && spend.costUsd > 0
      ? {
          title: intl.formatMessage({ defaultMessage: 'Benchmark a lower-cost route' }),
          evidence: intl.formatMessage(
            { defaultMessage: '{model} had the highest observed spend at {cost}.' },
            { model: spend.name, cost: intl.formatNumber(spend.costUsd, { style: 'currency', currency: 'USD' }) },
          ),
          do: intl.formatMessage({
            defaultMessage: 'Test a lower-cost model against this workload’s quality and latency targets.',
          }),
          avoid: intl.formatMessage({ defaultMessage: 'Avoid switching production traffic based on cost alone.' }),
          to: '/models',
          link: intl.formatMessage({ defaultMessage: 'Compare models' }),
        }
      : null,
  ].filter((item) => item !== null);

  return (
    <Card id="perspectives" title={intl.formatMessage({ defaultMessage: 'Perspectives' })}>
      {guidance.length === 0 ? (
        <p className="m-0 p-4 text-sm" style={{ color: colors.muted }}>
          {intl.formatMessage({
            defaultMessage:
              'Keep monitoring usage. There is insufficient evidence for a routing or spend recommendation in this scope.',
          })}
        </p>
      ) : (
        <ul className="m-0 list-none p-0">
          {guidance.map((item) => (
            <li
              className="space-y-2 border-b p-4 last:border-b-0"
              style={{ borderColor: colors.border }}
              key={item.title}
            >
              <h3 className="m-0 border-0 p-0 text-sm font-bold">{item.title}</h3>
              <p className="m-0 break-words text-xs" style={{ color: colors.muted }}>
                {item.evidence}
              </p>
              <p className="m-0 text-xs">{item.do}</p>
              <p className="m-0 text-xs">{item.avoid}</p>
              <Link to={item.to} className="inline-block text-xs font-bold" style={{ color: colors.accent }}>
                {item.link}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function BreakdownTable({ rows, heading }: { rows: EvaluationRow[]; heading: string }) {
  const intl = useIntl();
  return rows.length === 0 ? (
    <p className="m-0 p-4 text-sm">{intl.formatMessage({ defaultMessage: 'No observations for this breakdown.' })}</p>
  ) : (
    <div className="max-h-[26rem] overflow-auto p-4" tabIndex={0} aria-label={heading}>
      <table className="m-0 w-full text-left text-xs" aria-label={heading}>
        <thead>
          <tr>
            <th scope="col">{heading}</th>
            <th scope="col">{intl.formatMessage({ defaultMessage: 'Requests' })}</th>
            <th scope="col">{intl.formatMessage({ defaultMessage: 'Policy exceptions' })}</th>
            <th scope="col">{intl.formatMessage({ defaultMessage: 'Observed spend' })}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td className="min-w-32 break-words font-mono">
                {row.name ?? intl.formatMessage({ defaultMessage: 'Unattributed' })}
              </td>
              <td>{intl.formatNumber(row.requests)}</td>
              <td>{intl.formatNumber(row.exceptions)}</td>
              <td>{intl.formatNumber(row.costUsd, { style: 'currency', currency: 'USD' })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
