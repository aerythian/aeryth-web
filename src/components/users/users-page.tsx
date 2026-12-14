import { Fragment, useMemo, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  Users as UsersIcon,
  DollarSign,
  Coins,
  AlertTriangle,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { SearchInput } from '@/ui-elements/common/search-input';
import { UserAvatar } from '@/ui-elements/common/user-avatar';
import { useUsersUsage, useUserModels } from '@/app/hooks/use-analytics';
import { useMemberEmail, useMembers } from '@/app/hooks/use-workspace';
import type { UserUsageRow } from '@/app/api/analytics';
import type { Workspace } from '@/app/api/workspace';
import { surfaces } from '@/ui-elements';
import { useIntl } from 'react-intl';

const FG = 'var(--brutalist-fg)';
const MUTED = 'var(--brutalist-muted)';
const ACCENT = 'var(--brutalist-accent)';
const cardStyle = { backgroundColor: 'var(--brutalist-bg)', borderColor: 'var(--brutalist-border)' };
const barStyle = { backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-border)' };

type SortKey = keyof Pick<
  UserUsageRow,
  'userId' | 'eventCount' | 'costUsd' | 'tokens' | 'co2g' | 'modelCount' | 'shadowCount'
>;

export function UsersUsagePanel({
  workspaces,
  workspaceId,
  onWorkspaceChange,
}: {
  workspaces: Workspace[];
  workspaceId: string;
  onWorkspaceChange: (id: string) => void;
}) {
  const intl = useIntl();
  const { data: users, isLoading } = useUsersUsage();
  const { data: members } = useMembers();

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'costUsd', dir: 'desc' });
  const [expanded, setExpanded] = useState<string | null>(null);
  const columns: { key: SortKey; label: string; align: 'left' | 'right' }[] = [
    { key: 'userId', label: intl.formatMessage({ defaultMessage: 'User' }), align: 'left' },
    { key: 'eventCount', label: intl.formatMessage({ defaultMessage: 'Events' }), align: 'right' },
    { key: 'costUsd', label: intl.formatMessage({ defaultMessage: 'Cost' }), align: 'right' },
    { key: 'tokens', label: intl.formatMessage({ defaultMessage: 'Tokens' }), align: 'right' },
    { key: 'co2g', label: 'CO2', align: 'right' },
    { key: 'modelCount', label: intl.formatMessage({ defaultMessage: 'Models' }), align: 'right' },
    { key: 'shadowCount', label: intl.formatMessage({ defaultMessage: 'Shadow' }), align: 'right' },
  ];

  const emailFor = useMemberEmail();
  const rows = useMemo(() => {
    const teams = new Map((members ?? []).map((member) => [member.id, member.workspaceId]));
    return (users ?? [])
      .filter((user) => !workspaceId || teams.get(user.userId) === workspaceId)
      .map((user) => ({
        ...user,
        email: emailFor(user.userId),
        team: workspaces.find((workspace) => workspace.id === teams.get(user.userId))?.name,
      }));
  }, [users, members, workspaceId, emailFor, workspaces]);

  const kpis = useMemo(() => {
    const totalCost = rows.reduce((s, r) => s + r.costUsd, 0);
    const totalTokens = rows.reduce((s, r) => s + r.tokens, 0);
    const shadowUsers = rows.filter((r) => r.shadowCount > 0).length;
    return {
      activeUsers: rows.length,
      totalCost,
      avgCost: rows.length ? totalCost / rows.length : 0,
      totalTokens,
      shadowUsers,
    };
  }, [rows]);

  const topByCost = useMemo(() => [...rows].sort((a, b) => b.costUsd - a.costUsd).slice(0, 10), [rows]);

  const visibleRows = useMemo(() => {
    const filtered = rows.filter((r) => r.email.toLowerCase().includes(search.toLowerCase()));
    const dir = sort.dir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      if (typeof av === 'string' && typeof bv === 'string') return av.localeCompare(bv) * dir;
      return ((av as number) - (bv as number)) * dir;
    });
  }, [rows, search, sort]);

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'desc' }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-xs tracking-widest" style={{ color: MUTED }}>
          {intl.formatMessage({ defaultMessage: 'AI usage and shadow-tool exposure by user' })}
        </p>
        <select
          aria-label={intl.formatMessage({ defaultMessage: 'Filter users by workspace' })}
          value={workspaceId}
          onChange={(event) => onWorkspaceChange(event.target.value)}
          className="border-2 px-3 py-2 text-xs"
          style={surfaces.field}
        >
          <option value="">{intl.formatMessage({ defaultMessage: 'All workspaces' })}</option>
          {workspaces.map((workspace) => (
            <option key={workspace.id} value={workspace.id}>
              {workspace.name}
            </option>
          ))}
        </select>
      </div>

      {/* KPI CARDS */}
      <div
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-px"
        style={{ backgroundColor: 'var(--brutalist-border)' }}
      >
        <Kpi
          icon={UsersIcon}
          label={intl.formatMessage({ defaultMessage: 'Active Users' })}
          value={kpis.activeUsers}
          loading={isLoading}
        />
        <Kpi
          icon={DollarSign}
          label={intl.formatMessage({ defaultMessage: 'Total Cost' })}
          value={intl.formatNumber(kpis.totalCost, { style: 'currency', currency: 'USD' })}
          loading={isLoading}
        />
        <Kpi
          icon={DollarSign}
          label={intl.formatMessage({ defaultMessage: 'Avg / User' })}
          value={intl.formatNumber(kpis.avgCost, { style: 'currency', currency: 'USD' })}
          loading={isLoading}
        />
        <Kpi
          icon={Coins}
          label={intl.formatMessage({ defaultMessage: 'Total Tokens' })}
          value={intl.formatNumber(kpis.totalTokens)}
          loading={isLoading}
        />
        <Kpi
          icon={AlertTriangle}
          label={intl.formatMessage({ defaultMessage: 'Shadow Users' })}
          value={kpis.shadowUsers}
          loading={isLoading}
          accent
        />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        {/* TOP USERS BY COST */}
        <div className="order-2 min-w-0 border-2" style={cardStyle}>
          <div className="border-b-2 p-4" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'TOP USERS BY COST' })}
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              {intl.formatMessage({ defaultMessage: 'Highest AI spend' })}
            </p>
          </div>
          <div className="p-3">
            {isLoading ? (
              <div className="h-[276px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ) : (
              <ResponsiveContainer width="100%" height={276}>
                <BarChart data={topByCost} layout="vertical" margin={{ left: 0, right: 12 }}>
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
                    dataKey="email"
                    stroke={MUTED}
                    fontSize={11}
                    width={94}
                    tickFormatter={(email: string) => email.split('@')[0]}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--brutalist-grid)' }}
                    content={({ active, payload }) =>
                      active && payload?.length ? (
                        <div className="border-2 p-3 text-xs" style={{ ...barStyle, borderColor: ACCENT }}>
                          <div style={{ color: FG }} className="font-bold">
                            {payload[0].payload.email}
                          </div>
                          <div style={{ color: ACCENT }} className="font-mono mt-1">
                            {intl.formatMessage(
                              { defaultMessage: '{cost} · {events, plural, one {# event} other {# events}}' },
                              {
                                cost: intl.formatNumber(Number(payload[0].value), {
                                  style: 'currency',
                                  currency: 'USD',
                                }),
                                events: payload[0].payload.eventCount,
                              },
                            )}
                          </div>
                        </div>
                      ) : null
                    }
                  />
                  <Bar dataKey="costUsd" fill={ACCENT} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* LEADERBOARD */}
        <div className="order-1 min-w-0 border-2" style={cardStyle}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 p-4" style={barStyle}>
            <div>
              <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
                {users
                  ? intl.formatMessage({ defaultMessage: 'LEADERBOARD [ {count} ]' }, { count: rows.length })
                  : intl.formatMessage({ defaultMessage: 'LEADERBOARD' })}
              </h2>
              <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
                {intl.formatMessage({ defaultMessage: 'Per-user AI usage' })}
              </p>
            </div>
            <SearchInput
              placeholder={intl.formatMessage({ defaultMessage: 'FILTER BY USER...' })}
              value={search}
              onChange={setSearch}
              className="md:w-72"
            />
          </div>
          {isLoading ? (
            <div className="p-5 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-10 animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
              ))}
            </div>
          ) : (
            <div className="max-h-[460px] overflow-auto">
              <table className="min-w-[570px] [&_td]:px-2 [&_td]:py-2 [&_th]:px-2 [&_th]:py-2">
                <thead className="sticky top-0 z-10">
                  <tr>
                    {columns.map((c) => (
                      <th
                        key={c.key}
                        style={{ textAlign: c.align, cursor: 'pointer', userSelect: 'none' }}
                        onClick={() => toggleSort(c.key)}
                      >
                        <span
                          className={`inline-flex items-center gap-1 ${c.align === 'right' ? 'flex-row-reverse' : ''}`}
                        >
                          {c.label}
                          <ArrowUpDown className="h-3 w-3" style={{ opacity: sort.key === c.key ? 1 : 0.3 }} />
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((u) => {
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
                              <UserAvatar name={u.email} />
                              <button
                                type="button"
                                aria-expanded={isOpen}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setExpanded(isOpen ? null : u.userId);
                                }}
                                className="min-w-0 border-0 bg-transparent p-0 text-left leading-tight hover:underline"
                              >
                                <span className="block break-all font-bold" style={{ color: FG }}>
                                  {u.email}
                                </span>
                                {u.team && (
                                  <span className="block text-[10px]" style={{ color: MUTED }}>
                                    {u.team}
                                  </span>
                                )}
                              </button>
                            </div>
                          </td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{u.eventCount}</td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace', color: ACCENT, fontWeight: 700 }}>
                            {intl.formatNumber(u.costUsd, { style: 'currency', currency: 'USD' })}
                          </td>
                          <td
                            title={intl.formatNumber(u.tokens)}
                            style={{ textAlign: 'right', fontFamily: 'monospace' }}
                          >
                            {intl.formatNumber(u.tokens, { notation: 'compact', maximumFractionDigits: 1 })}
                          </td>
                          <td className="whitespace-nowrap" style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                            {intl.formatMessage(
                              { defaultMessage: '{value} g' },
                              { value: intl.formatNumber(u.co2g, { notation: 'compact', maximumFractionDigits: 1 }) },
                            )}
                          </td>
                          <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{u.modelCount}</td>
                          <td style={{ textAlign: 'right' }}>
                            {u.shadowCount > 0 ? (
                              <span className="font-mono font-bold" style={{ color: '#8b5b5b' }}>
                                ■ {u.shadowCount}
                              </span>
                            ) : (
                              <span className="font-mono" style={{ color: MUTED }}>
                                0
                              </span>
                            )}
                          </td>
                        </tr>
                        {isOpen && (
                          <tr>
                            <td colSpan={columns.length} style={{ padding: 0 }}>
                              <UserModelsPanel userId={u.userId} email={u.email} totalCost={u.costUsd} />
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                  {visibleRows.length === 0 && (
                    <tr>
                      <td colSpan={columns.length} style={{ textAlign: 'center', color: MUTED, padding: '2rem' }}>
                        {intl.formatMessage({ defaultMessage: 'NO USERS MATCH' })}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function UserModelsPanel({ userId, email, totalCost }: { userId: string; email: string; totalCost: number }) {
  const intl = useIntl();
  const { data: models, isLoading } = useUserModels(userId);

  return (
    <div
      className="p-5"
      style={{ backgroundColor: 'var(--brutalist-grid)', borderTop: `1px solid var(--brutalist-accent)` }}
    >
      <div className="text-xs font-bold tracking-widest mb-3" style={{ color: MUTED }}>
        {intl.formatMessage({ defaultMessage: 'MODELS USED BY {email}' }, { email: email.toUpperCase() })}
      </div>
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-8 animate-pulse" style={{ backgroundColor: 'var(--brutalist-bg)' }} />
          ))}
        </div>
      ) : !models || models.length === 0 ? (
        <div className="text-xs tracking-widest" style={{ color: MUTED }}>
          {intl.formatMessage({ defaultMessage: 'NO MODEL DATA' })}
        </div>
      ) : (
        <div className="space-y-2">
          {models.map((m) => {
            const pct = totalCost > 0 ? (m.costUsd / totalCost) * 100 : 0;
            return (
              <div
                key={m.model}
                className="flex items-center gap-4 px-3 py-2 border"
                style={{ backgroundColor: 'var(--brutalist-bg)', borderColor: 'var(--brutalist-border)' }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold tracking-widest truncate" style={{ color: FG }}>
                      {m.model}
                    </span>
                    {m.provider && (
                      <span className="text-xs tracking-widest" style={{ color: MUTED }}>
                        {m.provider.toUpperCase()}
                      </span>
                    )}
                  </div>
                  {/* cost-share bar */}
                  <div className="mt-1 h-1.5 w-full" style={{ backgroundColor: 'var(--brutalist-border)' }}>
                    <div className="h-full" style={{ width: `${pct}%`, backgroundColor: ACCENT }} />
                  </div>
                </div>
                <div className="text-right shrink-0" style={{ minWidth: '4rem' }}>
                  <div className="font-mono font-bold text-sm" style={{ color: ACCENT }}>
                    {intl.formatNumber(m.costUsd, { style: 'currency', currency: 'USD' })}
                  </div>
                  <div className="font-mono" style={{ fontSize: '10px', color: MUTED }}>
                    {intl.formatNumber(pct / 100, { style: 'percent', maximumFractionDigits: 0 })}
                  </div>
                </div>
                <div
                  className="text-right shrink-0 font-mono"
                  style={{ fontSize: '11px', color: MUTED, minWidth: '5rem' }}
                >
                  {intl.formatMessage(
                    { defaultMessage: '{count, plural, one {# call} other {# calls}}' },
                    { count: m.count },
                  )}
                  <br />
                  {intl.formatMessage({ defaultMessage: '{tokens} tokens' }, { tokens: intl.formatNumber(m.tokens) })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  loading,
  accent,
}: {
  icon: typeof UsersIcon;
  label: string;
  value: string | number;
  loading?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="p-4" style={{ backgroundColor: 'var(--brutalist-bg)' }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold tracking-widest" style={{ color: MUTED }}>
          {label}
        </span>
        <Icon className="h-4 w-4" style={{ color: accent ? '#8b5b5b' : ACCENT }} />
      </div>
      {loading ? (
        <div className="h-7 w-16 animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
      ) : (
        <div className="text-2xl font-bold font-mono" style={{ color: accent ? '#8b5b5b' : FG }}>
          {value}
        </div>
      )}
    </div>
  );
}
