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

const FG = 'var(--brutalist-fg)';
const MUTED = 'var(--brutalist-muted)';
const ACCENT = 'var(--brutalist-accent)';
const RED = '#8b5b5b';
const GREEN = '#3d7d4d';
const barStyle = { backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-border)' };

const CLASS_META: Record<string, { label: string; color: string }> = {
  pro: { label: 'Professional', color: GREEN },
  perso: { label: 'Personal', color: RED },
  ambigu: { label: 'Ambiguous', color: '#a87d3d' },
  unclassified: { label: 'Unclassified', color: MUTED },
};

const fmtTokens = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(0)}k` : `${n}`;

// Composite exposure-risk score per user.
const riskScore = (u: { shadowCount: number; shadowTokensIn: number; personalUseEvents: number }) =>
  Math.round(u.shadowCount * 2 + u.shadowTokensIn / 10_000 + u.personalUseEvents * 3);
const scoreLevel = (s: number): RiskLevel => (s >= 200 ? 'high' : s >= 80 ? 'medium' : 'low');

export function RiskPage() {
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
          label: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          rate: total > 0 ? (p.shadow / total) * 100 : 0,
          shadow: p.shadow,
        };
      }),
    [trend],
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
        label: CLASS_META[c.classification]?.label ?? c.classification,
        color: CLASS_META[c.classification]?.color ?? MUTED,
      }))
      .sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  }, [summary]);
  const classTotal = classData.reduce((s, c) => s + c.count, 0);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* HEADER */}
      <div>
        <div className="flex items-center gap-3">
          <ShieldAlert className="h-7 w-7" style={{ color: ACCENT }} />
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: FG }}>
            Risk Center
          </h1>
        </div>
        <p className="text-xs tracking-widest mt-2" style={{ color: MUTED }}>
          Shadow-AI exposure and data-governance risk
        </p>
      </div>

      {/* KPI CARDS */}
      <div
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-px"
        style={{ backgroundColor: 'var(--brutalist-border)' }}
      >
        <Kpi icon={Activity} label="Total Events" value={summary?.totalEvents ?? 0} loading={isLoading} />
        <Kpi
          icon={Percent}
          label="Shadow Rate"
          value={`${((summary?.shadowShare ?? 0) * 100).toFixed(1)}%`}
          loading={isLoading}
          danger
        />
        <Kpi
          icon={Database}
          label="Data Exposed"
          value={`${fmtTokens(summary?.shadowTokensIn ?? 0)} tok`}
          loading={isLoading}
          danger
        />
        <Kpi icon={Globe} label="Unapproved Tools" value={summary?.shadowHosts ?? 0} loading={isLoading} danger />
        <Kpi icon={UsersIcon} label="Shadow Users" value={summary?.shadowUsers ?? 0} loading={isLoading} danger />
        <Kpi
          icon={UserX}
          label="Personal Use"
          value={`${((summary?.personalUseShare ?? 0) * 100).toFixed(0)}%`}
          loading={isLoading}
          danger
        />
      </div>

      {/* SHADOW-AI RATE OVER TIME + DATA CLASSIFICATION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="p-5 border-b-2" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              SHADOW-AI RATE OVER TIME
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              % of daily traffic going to unapproved tools — last 30 days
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
                    tickFormatter={(v) => `${v.toFixed(0)}%`}
                  />
                  <Tooltip
                    content={({ active, payload }) =>
                      active && payload?.length ? (
                        <div className="border-2 p-3 text-xs" style={{ ...barStyle, borderColor: RED }}>
                          <div style={{ color: FG }} className="font-bold">
                            {payload[0].payload.label}
                          </div>
                          <div className="font-mono mt-1" style={{ color: RED }}>
                            {Number(payload[0].value).toFixed(1)}% shadow · {payload[0].payload.shadow} events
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
              DATA CLASSIFICATION
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              AI-judged: professional vs personal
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
                              {payload[0].name}: {payload[0].value}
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
                        {c.count} · {classTotal > 0 ? ((c.count / classTotal) * 100).toFixed(0) : 0}%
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
              OFF-CHANNEL ACCESS
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              Approved vs shadow requests per provider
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
                      tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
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
                              {payload[0].payload.approved} approved
                            </div>
                            <div className="font-mono" style={{ color: RED }}>
                              {payload[0].payload.shadow} shadow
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
                  <Legend color={GREEN} label="Approved" />
                  <Legend color={RED} label="Shadow (off-channel)" />
                </div>
              </>
            )}
          </div>
        </Card>

        <Card>
          <div className="p-5 border-b-2" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              UNAPPROVED DESTINATIONS
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              Data exposed (prompt tokens) per shadow host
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
                NO SHADOW TRAFFIC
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
                    tickFormatter={fmtTokens}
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
                            {fmtTokens(payload[0].payload.tokensIn)} tok · {payload[0].payload.count} req ·{' '}
                            {payload[0].payload.userCount} users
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
            EXPOSURE-RISK LEADERBOARD
          </h2>
          <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
            Composite risk: shadow volume + data exposed + personal use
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
            NO RISK USERS
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th style={{ textAlign: 'right' }}>Shadow Events</th>
                  <th style={{ textAlign: 'right' }}>Data Exposed</th>
                  <th style={{ textAlign: 'right' }}>Personal Use</th>
                  <th style={{ textAlign: 'right' }}>Tools</th>
                  <th style={{ textAlign: 'right' }}>Risk Score</th>
                  <th style={{ textAlign: 'right' }}>Level</th>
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
                          {u.shadowCount}
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                          {fmtTokens(u.shadowTokensIn)} tok
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{u.personalUseEvents}</td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{u.hostCount}</td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: ACCENT }}>
                          {u.score}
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
  const { data: hosts, isLoading } = useUserShadowHosts(userId);

  return (
    <div className="p-5" style={{ backgroundColor: 'var(--brutalist-grid)', borderTop: `1px solid ${RED}` }}>
      <div className="text-xs font-bold tracking-widest mb-3" style={{ color: MUTED }}>
        UNAPPROVED TOOLS USED BY {email.toUpperCase()}
      </div>
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-8 animate-pulse" style={{ backgroundColor: 'var(--brutalist-bg)' }} />
          ))}
        </div>
      ) : !hosts || hosts.length === 0 ? (
        <div className="text-xs tracking-widest" style={{ color: MUTED }}>
          NO SHADOW TOOLS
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
                    {fmtTokens(h.tokensIn)} tok
                  </div>
                  <div className="font-mono" style={{ fontSize: '10px', color: MUTED }}>
                    {pct.toFixed(0)}% of exposure
                  </div>
                </div>
                <div
                  className="text-right shrink-0 font-mono"
                  style={{ fontSize: '11px', color: MUTED, minWidth: '3.5rem' }}
                >
                  {h.count} req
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
