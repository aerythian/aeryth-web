import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { Database, Layers, Hash, DollarSign, Crown, ArrowUpDown } from 'lucide-react';
import { useModelsUsage, useModelsTimeseries } from '@/app/hooks/use-analytics';
import type { ModelUsageRow } from '@/app/api/analytics';
import { Card } from '@/ui-elements';
import { useIntl } from 'react-intl';

const FG = 'var(--brutalist-fg)';
const MUTED = 'var(--brutalist-muted)';
const ACCENT = 'var(--brutalist-accent)';
const barStyle = { backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-border)' };

const PALETTE = ['#9b7fc9', '#5b8def', '#10b981', '#d4915d', '#ec6f9b', '#8b5b5b'];
const PROVIDER_COLORS: Record<string, string> = {
  anthropic: '#d4915d',
  openai: '#10b981',
  google: '#5b8def',
  mistral: '#9b7fc9',
  deepseek: '#ec6f9b',
  'azure-openai': '#318c75',
  'amazon-bedrock': '#bb8b35',
  'alibaba-qwen': '#298c99',
  'moonshot-kimi': '#7581bd',
  nvidia: '#819248',
  meta: '#5979bd',
};
const providerColor = (p: string | null) => (p && PROVIDER_COLORS[p]) || ACCENT;
const costPer1k = (m: ModelUsageRow) => (m.tokens > 0 ? m.costUsd / (m.tokens / 1000) : 0);

type SortKey = keyof Pick<
  ModelUsageRow,
  'model' | 'requests' | 'userCount' | 'costUsd' | 'tokens' | 'co2g' | 'avgLatencyMs'
>;
export function ModelsPage() {
  const intl = useIntl();
  const { data: models, isLoading } = useModelsUsage();
  const { data: trend } = useModelsTimeseries(30);

  const [barMetric, setBarMetric] = useState<'costUsd' | 'requests'>('costUsd');
  const [barLimit, setBarLimit] = useState<number | 'all'>(20);
  const [sort, setSort] = useState<{ key: SortKey | 'per1k'; dir: 'asc' | 'desc' }>({ key: 'costUsd', dir: 'desc' });

  const rows = useMemo(() => models ?? [], [models]);

  const kpis = useMemo(() => {
    const totalRequests = rows.reduce((s, r) => s + r.requests, 0);
    const totalCost = rows.reduce((s, r) => s + r.costUsd, 0);
    const totalTokens = rows.reduce((s, r) => s + r.tokens, 0);
    const top = rows.reduce<ModelUsageRow | null>((a, b) => (!a || b.requests > a.requests ? b : a), null);
    return {
      modelCount: rows.length,
      totalRequests,
      totalCost,
      topModel: top?.model ?? '—',
      avgPer1k: totalTokens > 0 ? totalCost / (totalTokens / 1000) : 0,
    };
  }, [rows]);

  const barData = useMemo(
    () => [...rows].sort((a, b) => b[barMetric] - a[barMetric]).slice(0, barLimit === 'all' ? rows.length : barLimit),
    [rows, barMetric, barLimit],
  );

  const providerData = useMemo(() => {
    const map = new Map<string, number>();
    rows.forEach((r) => map.set(r.provider ?? 'unknown', (map.get(r.provider ?? 'unknown') ?? 0) + r.requests));
    return [...map.entries()]
      .map(([provider, requests]) => ({ provider, requests }))
      .sort((a, b) => b.requests - a.requests || a.provider.localeCompare(b.provider));
  }, [rows]);

  const topModels = useMemo(
    () =>
      [...rows]
        .sort((a, b) => b.requests - a.requests)
        .slice(0, 5)
        .map((m) => m.model),
    [rows],
  );

  const trendData = useMemo(() => {
    const points = trend ?? [];
    const dates = [...new Set(points.map((p) => p.date))].sort();
    const byDate = new Map<string, Record<string, number | string>>();
    dates.forEach((d) => {
      const row: Record<string, number | string> = {
        date: d,
        label: intl.formatDate(d, { month: 'short', day: 'numeric' }),
      };
      topModels.forEach((m) => (row[m] = 0));
      byDate.set(d, row);
    });
    points.forEach((p) => {
      if (topModels.includes(p.model)) (byDate.get(p.date)![p.model] as number) = p.eventCount;
    });
    return [...byDate.values()];
  }, [intl, trend, topModels]);

  const columns: { key: SortKey | 'per1k'; label: string; align: 'left' | 'right' }[] = [
    { key: 'model', label: intl.formatMessage({ defaultMessage: 'Model' }), align: 'left' },
    { key: 'requests', label: intl.formatMessage({ defaultMessage: 'Requests' }), align: 'right' },
    { key: 'userCount', label: intl.formatMessage({ defaultMessage: 'Users' }), align: 'right' },
    { key: 'costUsd', label: intl.formatMessage({ defaultMessage: 'Cost' }), align: 'right' },
    { key: 'tokens', label: intl.formatMessage({ defaultMessage: 'Tokens' }), align: 'right' },
    { key: 'co2g', label: intl.formatMessage({ defaultMessage: 'CO₂' }), align: 'right' },
    { key: 'avgLatencyMs', label: intl.formatMessage({ defaultMessage: 'Latency' }), align: 'right' },
    { key: 'per1k', label: intl.formatMessage({ defaultMessage: 'Cost/1k tokens' }), align: 'right' },
  ];

  const scatterData = useMemo(
    () =>
      rows.map((m) => ({
        model: m.model,
        requests: m.requests,
        per1k: costPer1k(m),
        cost: m.costUsd,
        provider: m.provider,
      })),
    [rows],
  );

  const sortedRows = useMemo(() => {
    const dir = sort.dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = sort.key === 'per1k' ? costPer1k(a) : a[sort.key];
      const bv = sort.key === 'per1k' ? costPer1k(b) : b[sort.key];
      if (typeof av === 'string' && typeof bv === 'string') return av.localeCompare(bv) * dir;
      return ((av as number) - (bv as number)) * dir;
    });
  }, [rows, sort]);

  const toggleSort = (key: SortKey | 'per1k') =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'desc' }));

  return (
    <div className="mx-auto w-full max-w-[1536px] space-y-5">
      {/* HEADER */}
      <div>
        <div className="flex items-center gap-3">
          <Database className="h-7 w-7" style={{ color: ACCENT }} />
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: FG }}>
            {intl.formatMessage({ defaultMessage: 'Models' })}
          </h1>
        </div>
        <p className="text-xs tracking-widest mt-2" style={{ color: MUTED }}>
          {intl.formatMessage({ defaultMessage: 'AI model usage, cost, and efficiency across your organization' })}
        </p>
      </div>

      {/* KPI CARDS */}
      <div
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-px"
        style={{ backgroundColor: 'var(--brutalist-border)' }}
      >
        <Kpi
          icon={Layers}
          label={intl.formatMessage({ defaultMessage: 'Models in use' })}
          value={intl.formatNumber(kpis.modelCount)}
          loading={isLoading}
        />
        <Kpi
          icon={Hash}
          label={intl.formatMessage({ defaultMessage: 'Total requests' })}
          value={intl.formatNumber(kpis.totalRequests)}
          loading={isLoading}
        />
        <Kpi
          icon={DollarSign}
          label={intl.formatMessage({ defaultMessage: 'Total cost' })}
          value={intl.formatNumber(kpis.totalCost, { style: 'currency', currency: 'USD' })}
          loading={isLoading}
        />
        <Kpi
          icon={Crown}
          label={intl.formatMessage({ defaultMessage: 'Most used' })}
          value={kpis.topModel}
          loading={isLoading}
          small
        />
        <Kpi
          icon={DollarSign}
          label={intl.formatMessage({ defaultMessage: 'Average cost/1k tokens' })}
          value={intl.formatNumber(kpis.avgPer1k, {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 3,
            maximumFractionDigits: 3,
          })}
          loading={isLoading}
        />
      </div>

      {/* BAR + PROVIDER DONUT */}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Card className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 p-4" style={barStyle}>
            <div>
              <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
                {barMetric === 'costUsd'
                  ? intl.formatMessage({ defaultMessage: 'MODELS BY COST' })
                  : intl.formatMessage({ defaultMessage: 'MODELS BY REQUESTS' })}
              </h2>
              <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
                {intl.formatMessage(
                  { defaultMessage: 'Showing {shown, number} of {total, number} models' },
                  { shown: barData.length, total: rows.length },
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={intl.formatMessage({ defaultMessage: 'Models to show' })}
                value={barLimit}
                onChange={(event) => setBarLimit(event.target.value === 'all' ? 'all' : Number(event.target.value))}
                className="border-2 px-2 py-1.5 text-xs"
                style={{ borderColor: 'var(--brutalist-border)', color: FG, backgroundColor: 'var(--brutalist-bg)' }}
              >
                {[20, 40].map((count) => (
                  <option key={count} value={count}>
                    {intl.formatMessage({ defaultMessage: '{count, number} models' }, { count })}
                  </option>
                ))}
                <option value="all">{intl.formatMessage({ defaultMessage: 'All models' })}</option>
              </select>
              {(['costUsd', 'requests'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setBarMetric(m)}
                  aria-pressed={barMetric === m}
                  className="text-xs font-bold tracking-widest"
                  style={{
                    background: barMetric === m ? ACCENT : 'transparent',
                    color: barMetric === m ? 'var(--brutalist-bg)' : MUTED,
                    border: `2px solid ${barMetric === m ? ACCENT : 'var(--brutalist-border)'}`,
                    padding: '0.4rem 0.8rem',
                  }}
                >
                  {m === 'costUsd'
                    ? intl.formatMessage({ defaultMessage: 'COST' })
                    : intl.formatMessage({ defaultMessage: 'REQUESTS' })}
                </button>
              ))}
            </div>
          </div>
          <div className="p-3">
            {isLoading ? (
              <div className="h-[320px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ) : (
              <div
                className="max-h-[365px] overflow-auto"
                tabIndex={0}
                aria-label={intl.formatMessage({ defaultMessage: 'Model ranking chart' })}
              >
                <ResponsiveContainer width="100%" height={Math.max(235, barData.length * 16 + 38)}>
                  <BarChart data={barData} layout="vertical" margin={{ left: 24, right: 16 }}>
                    <XAxis
                      type="number"
                      stroke={MUTED}
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) =>
                        barMetric === 'costUsd'
                          ? intl.formatNumber(v, { style: 'currency', currency: 'USD' })
                          : intl.formatNumber(v)
                      }
                    />
                    <YAxis
                      type="category"
                      dataKey="model"
                      stroke={MUTED}
                      fontSize={10}
                      width={110}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--brutalist-grid)' }}
                      content={({ active, payload }) =>
                        active && payload?.length ? (
                          <div className="border-2 p-3 text-xs" style={{ ...barStyle, borderColor: ACCENT }}>
                            <div style={{ color: FG }} className="font-bold">
                              {payload[0].payload.model}
                            </div>
                            <div style={{ color: ACCENT }} className="font-mono mt-1">
                              {barMetric === 'costUsd'
                                ? intl.formatNumber(Number(payload[0].value), { style: 'currency', currency: 'USD' })
                                : intl.formatMessage(
                                    { defaultMessage: '{count, plural, one {# request} other {# requests}}' },
                                    { count: Number(payload[0].value) },
                                  )}
                            </div>
                          </div>
                        ) : null
                      }
                    />
                    <Bar dataKey={barMetric} isAnimationActive={false}>
                      {barData.map((m) => (
                        <Cell key={m.model} fill={providerColor(m.provider)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </Card>

        <Card className="min-w-0">
          <div className="border-b-2 p-4" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'BY PROVIDER' })}
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              {intl.formatMessage({ defaultMessage: 'Share of requests' })}
            </p>
          </div>
          <div className="p-3">
            {isLoading ? (
              <div className="h-[260px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ) : (
              <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
                <ResponsiveContainer width="100%" height={210}>
                  <PieChart>
                    <Pie
                      data={providerData}
                      dataKey="requests"
                      nameKey="provider"
                      cx="50%"
                      cy="50%"
                      innerRadius="54%"
                      outerRadius="85%"
                      paddingAngle={2}
                      isAnimationActive={false}
                    >
                      {providerData.map((p) => (
                        <Cell
                          key={p.provider}
                          fill={providerColor(p.provider)}
                          stroke="var(--brutalist-bg)"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) =>
                        active && payload?.length ? (
                          <div className="border-2 p-2 text-xs" style={{ ...barStyle, borderColor: ACCENT }}>
                            <span style={{ color: FG }} className="font-bold">
                              {String(payload[0].name).toUpperCase()}: {intl.formatNumber(Number(payload[0].value))}
                            </span>
                          </div>
                        ) : null
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="max-h-[330px] space-y-1.5 overflow-y-auto">
                  {providerData.map((p) => (
                    <div key={p.provider} className="flex items-center justify-between text-xs tracking-widest">
                      <span className="flex min-w-0 items-center gap-2" style={{ color: MUTED }}>
                        <span
                          className="inline-block h-3 w-3 shrink-0"
                          style={{ backgroundColor: providerColor(p.provider) }}
                        />
                        <span className="truncate" title={p.provider}>
                          {p.provider.toUpperCase()}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono font-bold" style={{ color: FG }}>
                        {intl.formatNumber(p.requests)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* USAGE TREND MULTI-LINE */}
        <Card className="min-w-0">
          <div className="border-b-2 p-4" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'USAGE TREND' })}
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              {intl.formatMessage({ defaultMessage: 'Requests per day, top 5 models — last 30 days' })}
            </p>
          </div>
          <div className="p-3">
            {trendData.length === 0 ? (
              <div className="h-[245px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ) : (
              <ResponsiveContainer width="100%" height={245}>
                <LineChart data={trendData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--brutalist-border)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke={MUTED}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={24}
                  />
                  <YAxis stroke={MUTED} fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    content={({ active, payload, label }) =>
                      active && payload?.length ? (
                        <div className="border-2 p-3 text-xs" style={{ ...barStyle, borderColor: ACCENT }}>
                          <div style={{ color: FG }} className="font-bold mb-1">
                            {label}
                          </div>
                          {payload.map((s) => (
                            <div key={String(s.dataKey)} className="font-mono" style={{ color: s.color }}>
                              {String(s.dataKey)}: {intl.formatNumber(Number(s.value))}
                            </div>
                          ))}
                        </div>
                      ) : null
                    }
                  />
                  {topModels.map((m, i) => (
                    <Line
                      key={m}
                      type="monotone"
                      dataKey={m}
                      stroke={PALETTE[i % PALETTE.length]}
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            )}
            <div className="mt-3 flex flex-wrap gap-3">
              {topModels.map((m, i) => (
                <span key={m} className="flex items-center gap-2 text-xs tracking-widest" style={{ color: MUTED }}>
                  <span className="inline-block h-3 w-3" style={{ backgroundColor: PALETTE[i % PALETTE.length] }} />
                  {m}
                </span>
              ))}
            </div>
          </div>
        </Card>

        {/* EFFICIENCY SCATTER */}
        <Card className="min-w-0">
          <div className="border-b-2 p-4" style={barStyle}>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'EFFICIENCY' })}
            </h2>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              {intl.formatMessage({
                defaultMessage: 'Cost per 1k tokens vs. request volume — bubble size represents total cost',
              })}
            </p>
          </div>
          <div className="p-3">
            {isLoading ? (
              <div className="h-[245px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ) : (
              <ResponsiveContainer width="100%" height={245}>
                <ScatterChart margin={{ top: 12, right: 16, bottom: 16, left: 8 }}>
                  <CartesianGrid stroke="var(--brutalist-border)" strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    dataKey="requests"
                    name={intl.formatMessage({ defaultMessage: 'Requests' })}
                    stroke={MUTED}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    label={{
                      value: intl.formatMessage({ defaultMessage: 'REQUESTS' }),
                      position: 'insideBottom',
                      offset: -8,
                      fill: MUTED,
                      fontSize: 10,
                    }}
                  />
                  <YAxis
                    type="number"
                    dataKey="per1k"
                    name={intl.formatMessage({ defaultMessage: 'Cost/1k tokens' })}
                    stroke={MUTED}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => intl.formatNumber(v, { style: 'currency', currency: 'USD' })}
                  />
                  <ZAxis type="number" dataKey="cost" range={[80, 600]} />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3', stroke: ACCENT }}
                    content={({ active, payload }) =>
                      active && payload?.length ? (
                        <div className="border-2 p-3 text-xs" style={{ ...barStyle, borderColor: ACCENT }}>
                          <div style={{ color: FG }} className="font-bold">
                            {payload[0].payload.model}
                          </div>
                          <div className="font-mono mt-1" style={{ color: MUTED }}>
                            {intl.formatMessage(
                              { defaultMessage: '{requests, number} requests · {per1k}/1k · {total} total' },
                              {
                                requests: payload[0].payload.requests,
                                per1k: intl.formatNumber(payload[0].payload.per1k, {
                                  style: 'currency',
                                  currency: 'USD',
                                  minimumFractionDigits: 3,
                                  maximumFractionDigits: 3,
                                }),
                                total: intl.formatNumber(payload[0].payload.cost, {
                                  style: 'currency',
                                  currency: 'USD',
                                }),
                              },
                            )}
                          </div>
                        </div>
                      ) : null
                    }
                  />
                  <Scatter data={scatterData} isAnimationActive={false}>
                    {scatterData.map((d) => (
                      <Cell
                        key={d.model}
                        fill={providerColor(d.provider)}
                        fillOpacity={0.7}
                        stroke={providerColor(d.provider)}
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* LEADERBOARD */}
      <Card>
        <div className="p-5 border-b-2" style={barStyle}>
          <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
            {models
              ? intl.formatMessage({ defaultMessage: 'MODEL LEADERBOARD [ {count, number} ]' }, { count: rows.length })
              : intl.formatMessage({ defaultMessage: 'MODEL LEADERBOARD' })}
          </h2>
          <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
            {intl.formatMessage({ defaultMessage: 'Click a column to sort' })}
          </p>
        </div>
        {isLoading ? (
          <div className="p-5 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ))}
          </div>
        ) : (
          <div className="max-h-[470px] overflow-auto">
            <table className="min-w-[730px] [&_td]:px-2 [&_td]:py-2 [&_th]:px-2 [&_th]:py-2">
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
                {sortedRows.map((m) => (
                  <tr key={m.model}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-3 w-3 shrink-0"
                          style={{ backgroundColor: providerColor(m.provider) }}
                        />
                        <span style={{ fontWeight: 600, color: FG }}>{m.model}</span>
                        <span className="tracking-widest" style={{ fontSize: '10px', color: MUTED }}>
                          {m.provider?.toUpperCase()}
                        </span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{intl.formatNumber(m.requests)}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{intl.formatNumber(m.userCount)}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace', color: ACCENT, fontWeight: 700 }}>
                      {intl.formatNumber(m.costUsd, { style: 'currency', currency: 'USD' })}
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{intl.formatNumber(m.tokens)}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                      {intl.formatNumber(m.co2g, { maximumFractionDigits: 1 })} g
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                      {intl.formatNumber(m.avgLatencyMs)} ms
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                      {intl.formatNumber(costPer1k(m), {
                        style: 'currency',
                        currency: 'USD',
                        minimumFractionDigits: 3,
                        maximumFractionDigits: 3,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  loading,
  small,
}: {
  icon: typeof Database;
  label: string;
  value: string | number;
  loading?: boolean;
  small?: boolean;
}) {
  return (
    <div className="p-4" style={{ backgroundColor: 'var(--brutalist-bg)' }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold tracking-widest" style={{ color: MUTED }}>
          {label}
        </span>
        <Icon className="h-4 w-4" style={{ color: ACCENT }} />
      </div>
      {loading ? (
        <div className="h-7 w-16 animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
      ) : (
        <div className={`font-bold font-mono ${small ? 'text-base truncate' : 'text-2xl'}`} style={{ color: FG }}>
          {value}
        </div>
      )}
    </div>
  );
}
