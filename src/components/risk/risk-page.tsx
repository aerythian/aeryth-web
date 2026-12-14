import { Fragment, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ShieldAlert,
  Activity,
  Percent,
  Users as UsersIcon,
  Database,
  UserX,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { UserAvatar } from '@/ui-elements/common/user-avatar';
import { Button, Card } from '@/ui-elements';
import { PromptInvestigation } from '@/components/prompts/prompts-page';
import {
  useRiskSummary,
  useShadowHosts,
  useShadowUsers,
  useRiskByProvider,
  useRiskByModel,
  useRiskTimeseries,
  useUserShadowHosts,
} from '@/app/hooks/use-analytics';
import { useCatalogModels, useCatalogProviders } from '@/app/hooks/use-catalog';
import { useMemberEmail } from '@/app/hooks/use-workspace';
import type { RiskModelRow } from '@/app/api/analytics';
import { useIntl } from 'react-intl';

const FG = 'var(--brutalist-fg)';
const MUTED = 'var(--brutalist-muted)';
const ACCENT = 'var(--brutalist-accent)';
const RED = '#8b5b5b';
const AMBER = '#a87d3d';
const GREEN = '#3d7d4d';
const UNKNOWN = '#6f747a';
const barStyle = { backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-border)' };

const CLASS_COLORS: Record<string, string> = {
  pro: GREEN,
  perso: RED,
  ambigu: AMBER,
  unclassified: MUTED,
};

export function RiskPage() {
  const intl = useIntl();
  const [params, setParams] = useSearchParams();
  const investigatePrompts = params.get('view') === 'prompts';
  return (
    <div className="mx-auto w-full max-w-[1536px] space-y-5">
      <header>
        <div className="flex items-center gap-3">
          <ShieldAlert className="h-7 w-7" style={{ color: ACCENT }} aria-hidden="true" />
          <h1 className="m-0 border-0 p-0 text-3xl font-bold tracking-tight" style={{ color: FG }}>
            {intl.formatMessage({ defaultMessage: 'Risk Center' })}
          </h1>
        </div>
        <p className="mt-2 text-sm" style={{ color: MUTED }}>
          {intl.formatMessage({
            defaultMessage: 'AI policy violations, off-channel exposure and data-governance risk',
          })}
        </p>
      </header>
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label={intl.formatMessage({ defaultMessage: 'Risk views' })}
      >
        <Button
          type="button"
          size="sm"
          variant={investigatePrompts ? 'ghost' : 'accent'}
          aria-pressed={!investigatePrompts}
          onClick={() => setParams({})}
        >
          {intl.formatMessage({ defaultMessage: 'Risk overview' })}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={investigatePrompts ? 'accent' : 'ghost'}
          aria-pressed={investigatePrompts}
          onClick={() => setParams({ view: 'prompts' })}
        >
          {intl.formatMessage({ defaultMessage: 'Prompt investigation' })}
        </Button>
      </div>
      {investigatePrompts ? <PromptInvestigation /> : <RiskOverview />}
    </div>
  );
}

function RiskOverview() {
  const intl = useIntl();
  const { data: summary, isLoading } = useRiskSummary();
  const { data: hosts } = useShadowHosts();
  const { data: offenders } = useShadowUsers();
  const emailFor = useMemberEmail();
  const { data: providers } = useRiskByProvider();
  const { data: models } = useRiskByModel();
  const { data: trend } = useRiskTimeseries(30);
  const { data: catalogProviders } = useCatalogProviders();
  const { data: catalogModels } = useCatalogModels();
  const [expanded, setExpanded] = useState<string | null>(null);

  // Daily policy-violation share, split between governed and off-channel traffic.
  const rateData = useMemo(
    () =>
      (trend ?? []).map((p) => {
        const unapproved = p.unapproved ?? 0;
        const total = p.approved + unapproved + p.shadow + p.unknown;
        return {
          label: intl.formatDate(p.date, { month: 'short', day: 'numeric' }),
          unapprovedRate: total > 0 ? (unapproved / total) * 100 : 0,
          shadowRate: total > 0 ? (p.shadow / total) * 100 : 0,
          violationRate: total > 0 ? ((unapproved + p.shadow) / total) * 100 : 0,
          unapproved,
          shadow: p.shadow,
        };
      }),
    [intl, trend],
  );

  const rateCeiling = Math.min(
    100,
    Math.max(5, Math.ceil(Math.max(0, ...rateData.map((point) => point.violationRate)) / 5) * 5),
  );
  const hostData = useMemo(() => [...(hosts ?? [])].sort((a, b) => b.count - a.count).slice(0, 8), [hosts]);
  const providerData = useMemo(
    () =>
      [...(providers ?? [])]
        .filter((p) => p.total > 0)
        .sort((a, b) => b.unapproved + b.shadow - (a.unapproved + a.shadow) || b.total - a.total)
        .slice(0, 8)
        .reverse(),
    [providers],
  );
  const modelData = useMemo(() => {
    const providerApproval = new Map<string, boolean>();
    for (const provider of catalogProviders ?? []) {
      providerApproval.set(provider.providerId.toLowerCase(), provider.approved);
      providerApproval.set(provider.displayName.toLowerCase(), provider.approved);
    }
    const policyByModel = new Map(
      (catalogModels ?? []).map((model) => [
        `${model.providerId ?? ''}:${model.name}`.toLowerCase(),
        model.approved && (model.providerId ? providerApproval.get(model.providerId.toLowerCase()) !== false : true),
      ]),
    );
    const policiesByName = new Map<string, boolean[]>();
    for (const model of catalogModels ?? []) {
      const key = model.name.toLowerCase();
      const effective =
        model.approved && (model.providerId ? providerApproval.get(model.providerId.toLowerCase()) !== false : true);
      policiesByName.set(key, [...(policiesByName.get(key) ?? []), effective]);
    }

    return [...(models ?? [])]
      .filter((model) => model.total > 0)
      .map((model) => {
        const exactPolicy = policyByModel.get(`${model.provider ?? ''}:${model.model}`.toLowerCase());
        const namePolicies = policiesByName.get(model.model.toLowerCase());
        const providerPolicy = model.provider ? providerApproval.get(model.provider.toLowerCase()) : undefined;
        return {
          ...model,
          currentlyApproved: exactPolicy ?? (namePolicies?.length === 1 ? namePolicies[0] : providerPolicy),
        };
      })
      .sort((a, b) => b.unapproved + b.shadow - (a.unapproved + a.shadow) || b.total - a.total)
      .slice(0, 8);
  }, [catalogModels, catalogProviders, models]);
  const offenderRows = useMemo(
    () =>
      [...(offenders ?? [])].sort(
        (a, b) =>
          b.shadowTokensIn - a.shadowTokensIn ||
          b.shadowCount - a.shadowCount ||
          b.personalUseEvents - a.personalUseEvents,
      ),
    [offenders],
  );

  // Data classification (pro / perso / ambigu / unclassified) — AI-judged with regex fallback.
  const classData = useMemo(() => {
    const order = ['pro', 'perso', 'ambigu', 'unclassified'];
    return [...(summary?.classification ?? [])]
      .map((c) => ({
        key: c.classification,
        count: c.count,
        label:
          c.classification === 'pro'
            ? intl.formatMessage({ defaultMessage: 'Professional' })
            : c.classification === 'perso'
              ? intl.formatMessage({ defaultMessage: 'Personal' })
              : c.classification === 'ambigu'
                ? intl.formatMessage({ defaultMessage: 'Ambiguous' })
                : c.classification === 'unclassified'
                  ? intl.formatMessage({ defaultMessage: 'Unclassified' })
                  : c.classification,
        color: CLASS_COLORS[c.classification] ?? MUTED,
      }))
      .sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  }, [intl, summary]);
  const classTotal = classData.reduce((s, c) => s + c.count, 0);
  const formatTokens = (value: number) => intl.formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 });

  return (
    <div className="space-y-6">
      {/* KPI CARDS */}
      <div
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-px"
        style={{ backgroundColor: 'var(--brutalist-border)' }}
      >
        <Kpi
          icon={Activity}
          label={intl.formatMessage({ defaultMessage: 'Total events' })}
          value={intl.formatNumber(summary?.totalEvents ?? 0)}
          loading={isLoading}
        />
        <Kpi
          icon={Percent}
          label={intl.formatMessage({ defaultMessage: 'Violation rate' })}
          value={intl.formatNumber(summary?.policyViolationShare ?? 0, {
            style: 'percent',
            maximumFractionDigits: 1,
          })}
          loading={isLoading}
          danger
        />
        <Kpi
          icon={ShieldAlert}
          label={intl.formatMessage({ defaultMessage: 'Policy violations' })}
          value={intl.formatNumber(summary?.policyViolationEvents ?? 0)}
          loading={isLoading}
          danger
        />
        <Kpi
          icon={Database}
          label={intl.formatMessage({ defaultMessage: 'Tokens at risk' })}
          value={formatTokens(summary?.policyViolationTokensIn ?? 0)}
          loading={isLoading}
          danger
        />
        <Kpi
          icon={UsersIcon}
          label={intl.formatMessage({ defaultMessage: 'Affected users' })}
          value={intl.formatNumber(summary?.policyViolationUsers ?? 0)}
          loading={isLoading}
          danger
        />
        <Kpi
          icon={UserX}
          label={intl.formatMessage({ defaultMessage: 'Personal use' })}
          value={intl.formatNumber(summary?.personalUseShare ?? 0, { style: 'percent', maximumFractionDigits: 0 })}
          loading={isLoading}
          danger
        />
      </div>

      {/* POLICY VIOLATIONS OVER TIME + PROMPT PURPOSE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="p-5 border-b-2" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'POLICY VIOLATIONS OVER TIME' })}
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              {intl.formatMessage({
                defaultMessage:
                  'Daily traffic classified at ingestion as not approved by the organization or off-channel — last 30 days',
              })}
            </p>
          </div>
          <div className="p-5">
            {!trend ? (
              <div className="h-[280px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ) : rateData.length === 0 ? (
              <div
                className="h-[280px] flex items-center justify-center text-xs tracking-widest"
                style={{ color: MUTED }}
              >
                {intl.formatMessage({ defaultMessage: 'NO RISK DATA' })}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={rateData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="unapprovedRateG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={AMBER} stopOpacity={0.55} />
                      <stop offset="95%" stopColor={AMBER} stopOpacity={0.08} />
                    </linearGradient>
                    <linearGradient id="shadowRateG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={RED} stopOpacity={0.65} />
                      <stop offset="95%" stopColor={RED} stopOpacity={0.12} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--brutalist-border)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke={MUTED}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={24}
                  />
                  <YAxis
                    stroke={MUTED}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, rateCeiling]}
                    tickFormatter={(v) => intl.formatNumber(v / 100, { style: 'percent', maximumFractionDigits: 0 })}
                  />
                  <Tooltip
                    content={({ active, payload }) =>
                      active && payload?.length ? (
                        <div className="border-2 p-3 text-xs" style={{ ...barStyle, borderColor: RED }}>
                          <div style={{ color: FG }} className="font-bold">
                            {payload[0].payload.label}
                          </div>
                          <div className="font-mono mt-1" style={{ color: FG }}>
                            {intl.formatMessage(
                              { defaultMessage: '{rate} policy-violation rate' },
                              {
                                rate: intl.formatNumber(payload[0].payload.violationRate / 100, {
                                  style: 'percent',
                                  maximumFractionDigits: 1,
                                }),
                              },
                            )}
                          </div>
                          <div className="font-mono mt-1" style={{ color: AMBER }}>
                            {intl.formatMessage(
                              {
                                defaultMessage:
                                  '{count, plural, one {# not-approved event} other {# not-approved events}}',
                              },
                              { count: payload[0].payload.unapproved },
                            )}
                          </div>
                          <div className="font-mono" style={{ color: RED }}>
                            {intl.formatMessage(
                              {
                                defaultMessage:
                                  '{count, plural, one {# off-channel event} other {# off-channel events}}',
                              },
                              { count: payload[0].payload.shadow },
                            )}
                          </div>
                        </div>
                      ) : null
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey="unapprovedRate"
                    stackId="risk"
                    stroke={AMBER}
                    fill="url(#unapprovedRateG)"
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="shadowRate"
                    stackId="risk"
                    stroke={RED}
                    fill="url(#shadowRateG)"
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
            <div className="flex flex-wrap gap-4 mt-3">
              <Legend color={AMBER} label={intl.formatMessage({ defaultMessage: 'Not approved (model/provider)' })} />
              <Legend color={RED} label={intl.formatMessage({ defaultMessage: 'Off-channel' })} />
            </div>
          </div>
        </Card>

        {/* PROMPT PURPOSE (AI-judged) */}
        <Card>
          <div className="p-5 border-b-2" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'PROMPT PURPOSE' })}
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              {intl.formatMessage({ defaultMessage: 'AI-assessed professional vs. personal use' })}
            </p>
          </div>
          <div className="p-5">
            {!summary ? (
              <div className="h-[260px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ) : classData.length === 0 || classTotal === 0 ? (
              <div
                className="h-[260px] flex items-center justify-center text-xs tracking-widest"
                style={{ color: MUTED }}
              >
                {intl.formatMessage({ defaultMessage: 'NO CLASSIFICATION DATA' })}
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={classData}
                      dataKey="count"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={2}
                    >
                      {classData.map((c) => (
                        <Cell key={c.key} fill={c.color} stroke="var(--brutalist-bg)" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) =>
                        active && payload?.length ? (
                          <div className="border-2 p-2 text-xs" style={{ ...barStyle, borderColor: ACCENT }}>
                            <span style={{ color: FG }} className="font-bold">
                              {payload[0].name}: {intl.formatNumber(Number(payload[0].value))}
                            </span>
                          </div>
                        ) : null
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-3">
                  {classData.map((c) => (
                    <div key={c.key} className="flex items-center justify-between text-xs tracking-widest">
                      <span className="flex items-center gap-2" style={{ color: MUTED }}>
                        <span className="inline-block h-3 w-3" style={{ backgroundColor: c.color }} />
                        {c.label.toUpperCase()}
                      </span>
                      <span className="font-mono font-bold" style={{ color: FG }}>
                        {intl.formatNumber(c.count)} ·{' '}
                        {intl.formatNumber(classTotal > 0 ? c.count / classTotal : 0, {
                          style: 'percent',
                          maximumFractionDigits: 0,
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </Card>
      </div>

      {/* HISTORICAL STATUS BY PROVIDER + CURRENT MODEL POLICY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="p-5 border-b-2" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'STATUS BY PROVIDER' })}
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              {intl.formatMessage({
                defaultMessage: 'Historical event status at ingestion time — policy changes do not rewrite history',
              })}
            </p>
          </div>
          <div className="p-5">
            {!providers ? (
              <div className="h-[300px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ) : providerData.length === 0 ? (
              <div
                className="h-[300px] flex items-center justify-center text-xs tracking-widest"
                style={{ color: MUTED }}
              >
                {intl.formatMessage({ defaultMessage: 'NO PROVIDER TRAFFIC' })}
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={providerData} layout="vertical" stackOffset="expand" margin={{ left: 12, right: 16 }}>
                    <XAxis
                      type="number"
                      stroke={MUTED}
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => intl.formatNumber(v, { style: 'percent', maximumFractionDigits: 0 })}
                    />
                    <YAxis
                      type="category"
                      dataKey="provider"
                      stroke={MUTED}
                      fontSize={10}
                      width={80}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--brutalist-grid)' }}
                      content={({ active, payload }) =>
                        active && payload?.length ? (
                          <div className="border-2 p-3 text-xs" style={{ ...barStyle, borderColor: ACCENT }}>
                            <div style={{ color: FG }} className="font-bold">
                              {payload[0].payload.provider}
                            </div>
                            <div className="font-mono mt-1" style={{ color: GREEN }}>
                              {intl.formatMessage(
                                {
                                  defaultMessage:
                                    '{count, plural, one {# approved request} other {# approved requests}}',
                                },
                                { count: payload[0].payload.approved },
                              )}
                            </div>
                            <div className="font-mono" style={{ color: AMBER }}>
                              {intl.formatMessage(
                                {
                                  defaultMessage:
                                    '{count, plural, one {# request not approved by the organization} other {# requests not approved by the organization}}',
                                },
                                { count: payload[0].payload.unapproved },
                              )}
                            </div>
                            <div className="font-mono" style={{ color: RED }}>
                              {intl.formatMessage(
                                {
                                  defaultMessage:
                                    '{count, plural, one {# off-channel request} other {# off-channel requests}}',
                                },
                                { count: payload[0].payload.shadow },
                              )}
                            </div>
                            <div className="font-mono" style={{ color: UNKNOWN }}>
                              {intl.formatMessage(
                                {
                                  defaultMessage: '{count, plural, one {# unknown request} other {# unknown requests}}',
                                },
                                { count: payload[0].payload.unknown },
                              )}
                            </div>
                          </div>
                        ) : null
                      }
                    />
                    <Bar dataKey="approved" stackId="s" fill={GREEN} />
                    <Bar dataKey="unapproved" stackId="s" fill={AMBER} />
                    <Bar dataKey="shadow" stackId="s" fill={RED} />
                    <Bar dataKey="unknown" stackId="s" fill={UNKNOWN} />
                  </BarChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-4 mt-3">
                  <Legend color={GREEN} label={intl.formatMessage({ defaultMessage: 'Approved' })} />
                  <Legend
                    color={AMBER}
                    label={intl.formatMessage({ defaultMessage: 'Not approved (model/provider)' })}
                  />
                  <Legend color={RED} label={intl.formatMessage({ defaultMessage: 'Off-channel' })} />
                  <Legend color={UNKNOWN} label={intl.formatMessage({ defaultMessage: 'Unknown' })} />
                </div>
              </>
            )}
          </div>
        </Card>

        <Card>
          <div className="p-5 border-b-2" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'MODEL POLICY & USAGE' })}
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              {intl.formatMessage({ defaultMessage: 'Current organization policy alongside historical usage status' })}
            </p>
          </div>
          <div className="p-5">
            {!models ? (
              <div className="h-[300px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ) : modelData.length === 0 ? (
              <div
                className="h-[300px] flex items-center justify-center text-xs tracking-widest"
                style={{ color: MUTED }}
              >
                {intl.formatMessage({ defaultMessage: 'NO MODEL TRAFFIC' })}
              </div>
            ) : (
              <div className="space-y-4">
                {modelData.map((model) => (
                  <ModelPolicyRow key={`${model.provider ?? ''}:${model.model}`} model={model} />
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* OFF-CHANNEL DESTINATIONS */}
      <Card>
        <div className="p-5 border-b-2" style={barStyle}>
          <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
            {intl.formatMessage({ defaultMessage: 'OFF-CHANNEL DESTINATIONS' })}
          </h2>
          <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
            {intl.formatMessage({
              defaultMessage: 'Observed requests to consumer AI hosts outside approved channels',
            })}
          </p>
        </div>
        <div className="p-5">
          {!hosts ? (
            <div className="h-[300px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
          ) : hostData.length === 0 ? (
            <div
              className="h-[300px] flex items-center justify-center text-xs tracking-widest"
              style={{ color: MUTED }}
            >
              {intl.formatMessage({ defaultMessage: 'NO OFF-CHANNEL TRAFFIC' })}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={hostData} layout="vertical" margin={{ left: 24, right: 16 }}>
                <XAxis
                  type="number"
                  stroke={MUTED}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => intl.formatNumber(value, { notation: 'compact' })}
                />
                <YAxis
                  type="category"
                  dataKey="host"
                  stroke={MUTED}
                  fontSize={9}
                  width={180}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'var(--brutalist-grid)' }}
                  content={({ active, payload }) =>
                    active && payload?.length ? (
                      <div className="border-2 p-3 text-xs" style={{ ...barStyle, borderColor: RED }}>
                        <div style={{ color: FG }} className="font-bold">
                          {payload[0].payload.host}
                        </div>
                        <div className="font-mono mt-1" style={{ color: MUTED }}>
                          {intl.formatMessage(
                            {
                              defaultMessage:
                                '{requests, plural, one {# request} other {# requests}} · {users, plural, one {# user} other {# users}}',
                            },
                            {
                              requests: payload[0].payload.count,
                              users: payload[0].payload.userCount,
                            },
                          )}
                        </div>
                      </div>
                    ) : null
                  }
                />
                <Bar dataKey="count" fill={RED} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      {/* OFF-CHANNEL REVIEW QUEUE */}
      <Card>
        <div className="p-5 border-b-2" style={barStyle}>
          <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
            {intl.formatMessage({ defaultMessage: 'OFF-CHANNEL REVIEW QUEUE' })}
          </h2>
          <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
            {intl.formatMessage({ defaultMessage: 'Ranked by prompt tokens sent outside approved channels' })}
          </p>
        </div>
        {!offenders ? (
          <div className="p-5 space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-10 animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ))}
          </div>
        ) : offenderRows.length === 0 ? (
          <div className="p-10 text-center text-xs tracking-widest" style={{ color: MUTED }}>
            {intl.formatMessage({ defaultMessage: 'NO AT-RISK USERS' })}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>{intl.formatMessage({ defaultMessage: 'User' })}</th>
                  <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Off-channel events' })}</th>
                  <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Prompt tokens' })}</th>
                  <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Personal prompts' })}</th>
                  <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Destinations' })}</th>
                </tr>
              </thead>
              <tbody>
                {offenderRows.map((u) => {
                  const isOpen = expanded === u.userId;
                  return (
                    <Fragment key={u.userId}>
                      <tr onClick={() => setExpanded(isOpen ? null : u.userId)} style={{ cursor: 'pointer' }}>
                        <td>
                          <div className="flex items-center gap-2">
                            {isOpen ? (
                              <ChevronDown className="h-4 w-4 shrink-0" style={{ color: ACCENT }} />
                            ) : (
                              <ChevronRight className="h-4 w-4 shrink-0" style={{ color: MUTED }} />
                            )}
                            <UserAvatar name={emailFor(u.userId)} />
                            <span style={{ fontWeight: 600, color: FG }}>{emailFor(u.userId)}</span>
                          </div>
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: RED }}>
                          {intl.formatNumber(u.shadowCount)}
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                          {intl.formatMessage(
                            { defaultMessage: '{count} tokens' },
                            { count: formatTokens(u.shadowTokensIn) },
                          )}
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                          {intl.formatNumber(u.personalUseEvents)}
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                          {intl.formatNumber(u.hostCount)}
                        </td>
                      </tr>
                      {isOpen && (
                        <tr>
                          <td colSpan={5} style={{ padding: 0 }}>
                            <ShadowHostsPanel
                              userId={u.userId}
                              email={emailFor(u.userId)}
                              totalExposed={u.shadowTokensIn}
                            />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function ModelPolicyRow({ model }: { model: RiskModelRow & { currentlyApproved: boolean | undefined } }) {
  const intl = useIntl();
  const total = Math.max(model.total, 1);
  const policyLabel =
    model.currentlyApproved === true
      ? intl.formatMessage({ defaultMessage: 'APPROVED NOW' })
      : model.currentlyApproved === false
        ? intl.formatMessage({ defaultMessage: 'MODEL NOT APPROVED' })
        : intl.formatMessage({ defaultMessage: 'POLICY UNKNOWN' });
  const policyColor = model.currentlyApproved === true ? GREEN : model.currentlyApproved === false ? AMBER : UNKNOWN;

  return (
    <div>
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="min-w-0">
          <div className="text-xs font-bold tracking-widest truncate" style={{ color: FG }}>
            {model.model}
          </div>
          <div className="text-[10px] tracking-widest mt-0.5" style={{ color: MUTED }}>
            {(model.provider ?? intl.formatMessage({ defaultMessage: 'Unknown provider' })).toUpperCase()} ·{' '}
            {intl.formatMessage(
              { defaultMessage: '{count, plural, one {# historical event} other {# historical events}}' },
              { count: model.total },
            )}
          </div>
        </div>
        <span
          className="shrink-0 border px-2 py-1 text-[10px] font-bold tracking-widest"
          style={{ color: policyColor, borderColor: policyColor }}
        >
          {policyLabel}
        </span>
      </div>
      <div className="flex h-2 w-full overflow-hidden" style={{ backgroundColor: 'var(--brutalist-border)' }}>
        {model.approved > 0 && <span style={{ width: `${(model.approved / total) * 100}%`, backgroundColor: GREEN }} />}
        {model.unapproved > 0 && (
          <span style={{ width: `${(model.unapproved / total) * 100}%`, backgroundColor: AMBER }} />
        )}
        {model.shadow > 0 && <span style={{ width: `${(model.shadow / total) * 100}%`, backgroundColor: RED }} />}
        {model.unknown > 0 && <span style={{ width: `${(model.unknown / total) * 100}%`, backgroundColor: UNKNOWN }} />}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 font-mono text-[10px]">
        <span style={{ color: GREEN }}>
          {intl.formatMessage({ defaultMessage: '{count} approved' }, { count: model.approved })}
        </span>
        <span style={{ color: AMBER }}>
          {intl.formatMessage({ defaultMessage: '{count} while model not approved' }, { count: model.unapproved })}
        </span>
        <span style={{ color: RED }}>
          {intl.formatMessage({ defaultMessage: '{count} off-channel' }, { count: model.shadow })}
        </span>
        {model.unknown > 0 && (
          <span style={{ color: UNKNOWN }}>
            {intl.formatMessage({ defaultMessage: '{count} unknown' }, { count: model.unknown })}
          </span>
        )}
      </div>
    </div>
  );
}

function ShadowHostsPanel({ userId, email, totalExposed }: { userId: string; email: string; totalExposed: number }) {
  const intl = useIntl();
  const { data: hosts, isLoading } = useUserShadowHosts(userId);
  const formatTokens = (value: number) => intl.formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 });

  return (
    <div className="p-5" style={{ backgroundColor: 'var(--brutalist-grid)', borderTop: `1px solid ${RED}` }}>
      <div className="text-xs font-bold tracking-widest mb-3" style={{ color: MUTED }}>
        {intl.formatMessage(
          { defaultMessage: 'OFF-CHANNEL DESTINATIONS USED BY {email}' },
          { email: email.toUpperCase() },
        )}
      </div>
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-8 animate-pulse" style={{ backgroundColor: 'var(--brutalist-bg)' }} />
          ))}
        </div>
      ) : !hosts || hosts.length === 0 ? (
        <div className="text-xs tracking-widest" style={{ color: MUTED }}>
          {intl.formatMessage({ defaultMessage: 'NO OFF-CHANNEL DESTINATIONS' })}
        </div>
      ) : (
        <div className="space-y-2">
          {hosts.map((h) => {
            const pct = totalExposed > 0 ? (h.tokensIn / totalExposed) * 100 : 0;
            return (
              <div
                key={h.host}
                className="flex items-center gap-4 px-3 py-2 border"
                style={{ backgroundColor: 'var(--brutalist-bg)', borderColor: 'var(--brutalist-border)' }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold tracking-widest truncate" style={{ color: FG }}>
                      {h.host}
                    </span>
                    {h.provider && (
                      <span className="text-xs tracking-widest" style={{ color: MUTED }}>
                        {h.provider.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 h-1.5 w-full" style={{ backgroundColor: 'var(--brutalist-border)' }}>
                    <div className="h-full" style={{ width: `${pct}%`, backgroundColor: RED }} />
                  </div>
                </div>
                <div className="text-right shrink-0" style={{ minWidth: '5rem' }}>
                  <div className="font-mono font-bold text-sm" style={{ color: RED }}>
                    {intl.formatMessage({ defaultMessage: '{count} tokens' }, { count: formatTokens(h.tokensIn) })}
                  </div>
                  <div className="font-mono" style={{ fontSize: '10px', color: MUTED }}>
                    {intl.formatMessage(
                      { defaultMessage: '{percentage} of exposure' },
                      { percentage: intl.formatNumber(pct / 100, { style: 'percent', maximumFractionDigits: 0 }) },
                    )}
                  </div>
                </div>
                <div
                  className="text-right shrink-0 font-mono"
                  style={{ fontSize: '11px', color: MUTED, minWidth: '3.5rem' }}
                >
                  {intl.formatMessage(
                    { defaultMessage: '{count, plural, one {# request} other {# requests}}' },
                    { count: h.count },
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-2 text-xs tracking-widest" style={{ color: MUTED }}>
      <span className="inline-block h-3 w-3" style={{ backgroundColor: color }} />
      {label.toUpperCase()}
    </span>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  loading,
  danger,
}: {
  icon: typeof ShieldAlert;
  label: string;
  value: string | number;
  loading?: boolean;
  danger?: boolean;
}) {
  return (
    <div className="p-4" style={{ backgroundColor: 'var(--brutalist-bg)' }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold tracking-widest" style={{ color: MUTED }}>
          {label}
        </span>
        <Icon className="h-4 w-4" style={{ color: danger ? RED : ACCENT }} />
      </div>
      {loading ? (
        <div className="h-7 w-16 animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
      ) : (
        <div className="text-2xl font-bold font-mono" style={{ color: danger ? RED : FG }}>
          {value}
        </div>
      )}
    </div>
  );
}
