import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { colors } from '@/design-system';
import { useUsageTimeseries } from '../hooks/use-dashboard';

export function UsageChart() {
  const { data: timeseries, isLoading } = useUsageTimeseries(30);

  const data = (timeseries ?? []).map((point) => ({
    ...point,
    label: new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }));

  return (
    <div className="border overflow-hidden transition-all duration-500 hover:shadow-lg" style={{ backgroundColor: colors.bg, borderColor: colors.border }}>
      <div className="p-6 border-b" style={{ backgroundColor: colors.grid, borderColor: colors.border }}>
        <h3 className="text-lg font-bold tracking-tight" style={{ color: colors.fg }}>
          Usage Trend
        </h3>
        <p className="text-xs tracking-widest mt-1" style={{ color: colors.muted }}>
          Events per day — last 30 days
        </p>
      </div>

      {isLoading ? (
        <div className="p-6 animate-pulse" style={{ minHeight: '300px' }}>
          <div className="h-full w-full" style={{ backgroundColor: colors.grid }} />
        </div>
      ) : data.length === 0 ? (
        <div className="p-6 flex items-center justify-center" style={{ minHeight: '300px' }}>
          <p className="text-sm font-bold tracking-widest" style={{ color: colors.muted }}>
            NO USAGE DATA YET
          </p>
        </div>
      ) : (
        <div className="p-6">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9b7fc9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#9b7fc9" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} strokeOpacity={1} />
              <XAxis dataKey="label" stroke={colors.muted} fontSize={11} tickLine={false} axisLine={false} dy={10} minTickGap={24} />
              <YAxis stroke={colors.muted} fontSize={11} tickLine={false} axisLine={false} dx={-10} allowDecimals={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const point = payload[0].payload as (typeof data)[number];
                    return (
                      <div className="border p-3 text-xs" style={{ backgroundColor: colors.grid, borderColor: colors.accent }}>
                        <div style={{ color: colors.fg }} className="font-semibold">
                          {point.label}
                        </div>
                        <div style={{ color: colors.accent }} className="font-mono mt-1">
                          {point.eventCount.toLocaleString()} events
                        </div>
                        <div style={{ color: colors.muted }} className="font-mono mt-1">
                          ${point.costUsd.toFixed(2)} · {point.tokens.toLocaleString()} tokens
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="eventCount"
                stroke="#9b7fc9"
                fill="url(#colorEvents)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#9b7fc9', stroke: colors.bg, strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
