import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const FG = 'var(--brutalist-fg)';
const MUTED = 'var(--brutalist-muted)';
const ACCENT = 'var(--brutalist-accent)';
const barStyle = { backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-border)' };
const CHART_COLORS = ['#5b7a8b', '#8b5b5b', '#3d7d4d', '#a87d3d', '#6d5b8b', '#8b6d5b', '#5b8b7d', '#8b8b5b'];

export interface ChartSpec {
  type: 'bar' | 'line' | 'area' | 'pie';
  title?: string;
  xKey?: string;
  nameKey?: string;
  valueKey?: string;
  series?: { key: string; label?: string; color?: string }[];
  data: Record<string, unknown>[];
}

type Segment =
  { kind: 'text'; value: string } | { kind: 'chart'; spec: ChartSpec } | { kind: 'code'; lang: string; value: string };

/** Split an assistant answer into text / ```chart / ```code segments. */
function parseSegments(answer: string): Segment[] {
  const segments: Segment[] = [];
  const fence = /```(\w+)?\n?([\s\S]*?)```/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = fence.exec(answer)) !== null) {
    if (m.index > last) {
      const text = answer.slice(last, m.index).trim();
      if (text) segments.push({ kind: 'text', value: text });
    }
    const lang = (m[1] ?? '').toLowerCase();
    const body = m[2] ?? '';
    if (lang === 'chart') {
      try {
        const spec = JSON.parse(body) as ChartSpec;
        if (spec && Array.isArray(spec.data)) segments.push({ kind: 'chart', spec });
        else segments.push({ kind: 'code', lang, value: body.trim() });
      } catch {
        segments.push({ kind: 'code', lang: 'json', value: body.trim() });
      }
    } else {
      segments.push({ kind: 'code', lang: lang || 'text', value: body.trim() });
    }
    last = fence.lastIndex;
  }
  if (last < answer.length) {
    const text = answer.slice(last).trim();
    if (text) segments.push({ kind: 'text', value: text });
  }
  return segments;
}

export function ChartView({ spec }: { spec: ChartSpec }) {
  const series = spec.series ?? [];
  const tooltip = (
    <Tooltip
      cursor={{ fill: 'var(--brutalist-grid)' }}
      contentStyle={{ ...barStyle, border: '2px solid var(--brutalist-border)', fontSize: 12, fontFamily: 'monospace' }}
      labelStyle={{ color: FG }}
    />
  );

  return (
    <div className="my-3 border-2 p-4" style={barStyle}>
      {spec.title && (
        <div className="text-xs font-bold tracking-widest mb-3" style={{ color: FG }}>
          {spec.title.toUpperCase()}
        </div>
      )}
      <ResponsiveContainer width="100%" height={260}>
        {spec.type === 'pie' ? (
          <PieChart>
            <Pie
              data={spec.data}
              dataKey={spec.valueKey ?? 'value'}
              nameKey={spec.nameKey ?? spec.xKey ?? 'name'}
              cx="50%"
              cy="50%"
              outerRadius={90}
              innerRadius={45}
              paddingAngle={2}
            >
              {spec.data.map((_, i) => (
                <Cell
                  key={i}
                  fill={CHART_COLORS[i % CHART_COLORS.length]}
                  stroke="var(--brutalist-bg)"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            {tooltip}
          </PieChart>
        ) : spec.type === 'line' ? (
          <LineChart data={spec.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--brutalist-border)" vertical={false} />
            <XAxis dataKey={spec.xKey} stroke={MUTED} fontSize={10} tickLine={false} axisLine={false} />
            <YAxis stroke={MUTED} fontSize={10} tickLine={false} axisLine={false} />
            {tooltip}
            {series.map((s, i) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label ?? s.key}
                stroke={s.color ?? CHART_COLORS[i % CHART_COLORS.length]}
                strokeWidth={2}
                dot={false}
              />
            ))}
          </LineChart>
        ) : spec.type === 'area' ? (
          <AreaChart data={spec.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--brutalist-border)" vertical={false} />
            <XAxis dataKey={spec.xKey} stroke={MUTED} fontSize={10} tickLine={false} axisLine={false} />
            <YAxis stroke={MUTED} fontSize={10} tickLine={false} axisLine={false} />
            {tooltip}
            {series.map((s, i) => (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label ?? s.key}
                stroke={s.color ?? CHART_COLORS[i % CHART_COLORS.length]}
                fill={s.color ?? CHART_COLORS[i % CHART_COLORS.length]}
                fillOpacity={0.2}
                strokeWidth={2}
              />
            ))}
          </AreaChart>
        ) : (
          <BarChart data={spec.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--brutalist-border)" vertical={false} />
            <XAxis dataKey={spec.xKey} stroke={MUTED} fontSize={10} tickLine={false} axisLine={false} />
            <YAxis stroke={MUTED} fontSize={10} tickLine={false} axisLine={false} />
            {tooltip}
            {(series.length ? series : [{ key: spec.valueKey ?? 'value' }]).map((s, i) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.label ?? s.key}
                fill={s.color ?? CHART_COLORS[i % CHART_COLORS.length]}
              />
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

export function MessageContent({ answer }: { answer: string }) {
  const segments = parseSegments(answer);
  return (
    <div className="space-y-1">
      {segments.map((seg, i) => {
        if (seg.kind === 'chart') return <ChartView key={i} spec={seg.spec} />;
        if (seg.kind === 'code') {
          return (
            <pre
              key={i}
              className="my-2 text-xs p-3 overflow-auto"
              style={{ ...barStyle, border: '1px solid var(--brutalist-border)', color: ACCENT }}
            >
              {seg.value}
            </pre>
          );
        }
        return (
          <p
            key={i}
            className="text-sm leading-relaxed"
            style={{ color: FG, whiteSpace: 'pre-wrap', textTransform: 'none', letterSpacing: 'normal' }}
          >
            {seg.value}
          </p>
        );
      })}
    </div>
  );
}
