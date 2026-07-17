import { Fragment, useMemo, useState } from 'react';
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
  Globe,
  Database,
  UserX,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { UserAvatar } from '@/ui-elements/common/user-avatar';
import { RiskBadge } from '@/ui-elements/common/risk-badge';
import { Card } from '@/ui-elements';
import {
  useRiskSummary,
  useShadowHosts,
  useShadowUsers,
  useRiskByProvider,
  useRiskTimeseries,
  useUserShadowHosts,
} from '@/app/hooks/use-analytics';
import { useMemberEmail } from '@/app/hooks/use-workspace';
import type { RiskLevel } from '@/types';
import { useIntl } from 'react-intl';

const FG = 'var(--brutalist-fg)';
const MUTED = 'var(--brutalist-muted)';
const ACCENT = 'var(--brutalist-accent)';
const RED = '#8b5b5b';
const GREEN = '#3d7d4d';
const barStyle = { backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-border)' };

const CLASS_COLORS: Record<string, string> = {
  pro: GREEN,
  perso: RED,
  ambigu: '#a87d3d',
  unclassified: MUTED,
};

// Composite exposure-risk score per user.
const riskScore = (u: { shadowCount: number; shadowTokensIn: number; personalUseEvents: number }) =>
  Math.round(u.shadowCount * 2 + u.shadowTokensIn / 10_000 + u.personalUseEvents * 3);
const scoreLevel = (s: number): RiskLevel => (s >= 200 ? 'high' : s >= 80 ? 'medium' : 'low');

export function RiskPage() {
  const intl = useIntl();
  const { data: summary, isLoading } = useRiskSummary();
  const { data: hosts } = useShadowHosts();
  const { data: offenders } = useShadowUsers();
  const emailFor = useMemberEmail();
  const { data: providers } = useRiskByProvider();
  const { data: trend } = useRiskTimeseries(30);
  const [expanded, setExpanded] = useState<string | null>(null);

  // Shadow-AI rate over time (% of daily traffic that is shadow).
  const rateData = useMemo(
    () =>
      (trend ?? []).map((p) => {
        const total = p.approved + p.shadow + p.unknown;
        return {
          label: intl.formatDate(p.date, { month: 'short', day: 'numeric' }),
          rate: total > 0 ? (p.shadow / total) * 100 : 0,
          shadow: p.shadow,
        };
      }),
    [intl, trend],
  );

  const hostData = useMemo(() => [...(hosts ?? [])].slice(0, 8).reverse(), [hosts]);
  const providerData = useMemo(
    () =>
      [...(providers ?? [])]
        .filter((p) => p.total > 0)
        .slice(0, 8)
        .reverse(),
    [providers],
  );
  const offenderRows = useMemo(
    () => [...(offenders ?? [])].map((u) => ({ ...u, score: riskScore(u) })).sort((a, b) => b.score - a.score),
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
    <div className="max-w-7xl mx-auto space-y-8">
      {/* HEADER */}
      <div>
        <div className="flex items-center gap-3">
          <ShieldAlert className="h-7 w-7" style={{ color: ACCENT }} />
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: FG }}>
            {intl.formatMessage({ defaultMessage: 'Risk Center' })}
          </h1>
        </div>
        <p className="text-xs tracking-widest mt-2" style={{ color: MUTED }}>
          {intl.formatMessage({ defaultMessage: 'Shadow AI exposure and data-governance risk' })}
        </p>
      </div>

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
          label={intl.formatMessage({ defaultMessage: 'Shadow rate' })}
          value={intl.formatNumber(summary?.shadowShare ?? 0, { style: 'percent', maximumFractionDigits: 1 })}
          loading={isLoading}
          danger
        />
        <Kpi
          icon={Database}
          label={intl.formatMessage({ defaultMessage: 'Data exposed' })}
          value={intl.formatMessage(
            { defaultMessage: '{count} tokens' },
            { count: formatTokens(summary?.shadowTokensIn ?? 0) },
          )}
          loading={isLoading}
          danger
        />
        <Kpi
          icon={Globe}
          label={intl.formatMessage({ defaultMessage: 'Unapproved tools' })}
          value={intl.formatNumber(summary?.shadowHosts ?? 0)}
          loading={isLoading}
          danger
        />
        <Kpi
          icon={UsersIcon}
          label={intl.formatMessage({ defaultMessage: 'Shadow users' })}
          value={intl.formatNumber(summary?.shadowUsers ?? 0)}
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

      {/* SHADOW-AI RATE OVER TIME + DATA CLASSIFICATION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="p-5 border-b-2" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'SHADOW AI RATE OVER TIME' })}
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              {intl.formatMessage({
                defaultMessage: 'Percentage of daily traffic going to unapproved tools — last 30 days',
              })}
            </p>
          </div>
          <div className="p-5">
            {rateData.length === 0 ? (
              <div className="h-[280px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={rateData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rateG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={RED} stopOpacity={0.5} />
                      <stop offset="95%" stopColor={RED} stopOpacity={0.05} />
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
                    tickFormatter={(v) => intl.formatNumber(v / 100, { style: 'percent', maximumFractionDigits: 0 })}
                  />
                  <Tooltip
                    content={({ active, payload }) =>
                      active && payload?.length ? (
                        <div className="border-2 p-3 text-xs" style={{ ...barStyle, borderColor: RED }}>
                          <div style={{ color: FG }} className="font-bold">
                            {payload[0].payload.label}
                          </div>
                          <div className="font-mono mt-1" style={{ color: RED }}>
                            {intl.formatMessage(
                              { defaultMessage: '{rate} shadow · {count, plural, one {# event} other {# events}}' },
                              {
                                rate: intl.formatNumber(Number(payload[0].value) / 100, {
                                  style: 'percent',
                                  maximumFractionDigits: 1,
                                }),
                                count: payload[0].payload.shadow,
                              },
                            )}
                          </div>
                        </div>
                      ) : null
                    }
                  />
                  <Area type="monotone" dataKey="rate" stroke={RED} fill="url(#rateG)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* DATA CLASSIFICATION (AI-judged) */}
        <Card>
          <div className="p-5 border-b-2" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'DATA CLASSIFICATION' })}
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              {intl.formatMessage({ defaultMessage: 'AI-assessed: professional vs. personal' })}
            </p>
          </div>
          <div className="p-5">
            {classData.length === 0 ? (
              <div className="h-[260px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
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

      {/* OFF-CHANNEL PROVIDER + UNAPPROVED DESTINATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="p-5 border-b-2" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'OFF-CHANNEL ACCESS' })}
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              {intl.formatMessage({ defaultMessage: 'Approved vs. shadow requests by provider' })}
            </p>
          </div>
          <div className="p-5">
            {!providers ? (
              <div className="h-[300px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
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
                            <div className="font-mono" style={{ color: RED }}>
                              {intl.formatMessage(
                                { defaultMessage: '{count, plural, one {# shadow request} other {# shadow requests}}' },
                                { count: payload[0].payload.shadow },
                              )}
                            </div>
                          </div>
                        ) : null
                      }
                    />
                    <Bar dataKey="approved" stackId="s" fill={GREEN} />
                    <Bar dataKey="shadow" stackId="s" fill={RED} />
                  </BarChart>
                </ResponsiveContainer>
                <div className="flex gap-4 mt-3">
                  <Legend color={GREEN} label={intl.formatMessage({ defaultMessage: 'Approved' })} />
                  <Legend color={RED} label={intl.formatMessage({ defaultMessage: 'Shadow (off-channel)' })} />
                </div>
              </>
            )}
          </div>
        </Card>

        <Card>
          <div className="p-5 border-b-2" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'UNAPPROVED DESTINATIONS' })}
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              {intl.formatMessage({ defaultMessage: 'Data exposed (prompt tokens) by shadow host' })}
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
                {intl.formatMessage({ defaultMessage: 'NO SHADOW TRAFFIC' })}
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
                    tickFormatter={formatTokens}
                  />
                  <YAxis
                    type="category"
                    dataKey="host"
                    stroke={MUTED}
                    fontSize={9}
                    width={140}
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
                                  '{tokens} tokens · {requests, plural, one {# request} other {# requests}} · {users, plural, one {# user} other {# users}}',
                              },
                              {
                                tokens: formatTokens(payload[0].payload.tokensIn),
                                requests: payload[0].payload.count,
                                users: payload[0].payload.userCount,
                              },
                            )}
                          </div>
                        </div>
                      ) : null
                    }
                  />
                  <Bar dataKey="tokensIn" fill={RED} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* EXPOSURE-RISK LEADERBOARD */}
      <Card>
        <div className="p-5 border-b-2" style={barStyle}>
          <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
            {intl.formatMessage({ defaultMessage: 'EXPOSURE-RISK LEADERBOARD' })}
          </h2>
          <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
            {intl.formatMessage({ defaultMessage: 'Composite risk: shadow volume + data exposed + personal use' })}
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
                  <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Shadow events' })}</th>
                  <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Data exposed' })}</th>
                  <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Personal use' })}</th>
                  <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Tools' })}</th>
                  <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Risk score' })}</th>
                  <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Level' })}</th>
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
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: ACCENT }}>
                          {intl.formatNumber(u.score)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <RiskBadge level={scoreLevel(u.score)} />
                        </td>
                      </tr>
                      {isOpen && (
                        <tr>
                          <td colSpan={7} style={{ padding: 0 }}>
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

function ShadowHostsPanel({ userId, email, totalExposed }: { userId: string; email: string; totalExposed: number }) {
  const intl = useIntl();
  const { data: hosts, isLoading } = useUserShadowHosts(userId);
  const formatTokens = (value: number) => intl.formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 });

  return (
    <div className="p-5" style={{ backgroundColor: 'var(--brutalist-grid)', borderTop: `1px solid ${RED}` }}>
      <div className="text-xs font-bold tracking-widest mb-3" style={{ color: MUTED }}>
        {intl.formatMessage({ defaultMessage: 'UNAPPROVED TOOLS USED BY {email}' }, { email: email.toUpperCase() })}
      </div>
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-8 animate-pulse" style={{ backgroundColor: 'var(--brutalist-bg)' }} />
          ))}
        </div>
      ) : !hosts || hosts.length === 0 ? (
        <div className="text-xs tracking-widest" style={{ color: MUTED }}>
          {intl.formatMessage({ defaultMessage: 'NO SHADOW TOOLS' })}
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
