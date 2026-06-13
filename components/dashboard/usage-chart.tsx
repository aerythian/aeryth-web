"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDashboardUsage } from "@/lib/hooks/use-dashboard";

export function UsageChart() {
  const { data: usageData, isLoading } = useDashboardUsage(30);

  const data = usageData?.map(metric => ({
    date: new Date(metric.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    prompts: metric.prompts
  })) || [];

  return (
    <div
      className="border overflow-hidden transition-all duration-500 hover:shadow-lg"
      style={{
        backgroundColor: "var(--brutalist-bg)",
        borderColor: "var(--brutalist-border)",
      }}
    >
      <div
        className="p-6 border-b"
        style={{
          backgroundColor: "var(--brutalist-grid)",
          borderColor: "var(--brutalist-border)",
        }}
      >
        <h3
          className="text-lg font-bold tracking-tight"
          style={{ color: "var(--brutalist-fg)" }}
        >
          Usage Trend
        </h3>
        <p
          className="text-xs tracking-widest mt-1"
          style={{ color: "var(--brutalist-muted)" }}
        >
          Last 30 days
        </p>
      </div>

      <div className="p-6">
        {isLoading ? (
          <div
            className="animate-pulse"
            style={{
              backgroundColor: "var(--brutalist-grid)",
              height: "300px",
              width: "100%",
            }}
          />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPrompts" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9b7fc9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#9b7fc9" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--brutalist-border)"
                vertical={false}
                strokeOpacity={1}
              />
              <XAxis
                dataKey="date"
                stroke="var(--brutalist-muted)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis
                stroke="var(--brutalist-muted)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                dx={-10}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div
                        className="border p-3 text-xs"
                        style={{
                          backgroundColor: "var(--brutalist-grid)",
                          borderColor: "var(--brutalist-accent)",
                        }}
                      >
                        <div style={{ color: "var(--brutalist-fg)" }} className="font-semibold">
                          {payload[0].payload.date}
                        </div>
                        <div style={{ color: "var(--brutalist-accent)" }} className="font-mono mt-1">
                          {payload[0].value} prompts
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="prompts"
                stroke="#9b7fc9"
                fill="url(#colorPrompts)"
                strokeWidth={2}
                dot={false}
                activeDot={{
                  r: 4,
                  fill: "#9b7fc9",
                  stroke: "var(--brutalist-bg)",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
