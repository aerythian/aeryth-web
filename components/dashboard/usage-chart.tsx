"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { usageMetrics } from "@/lib/mock";

export function UsageChart() {
  const data = usageMetrics.map(metric => ({
    date: new Date(metric.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    prompts: metric.prompts
  }));

  return (
    <Card className="elevated-card">
      <CardHeader className="space-y-1 pb-4">
        <h3 className="text-lg font-semibold tracking-tight">Usage Over Time</h3>
        <p className="text-sm text-muted-foreground">
          Daily prompts in the last 30 days
        </p>
      </CardHeader>
      <CardContent className="pb-6">
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrompts" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="0"
              stroke="hsl(var(--border))"
              vertical={false}
              strokeOpacity={0.5}
            />
            <XAxis
              dataKey="date"
              stroke="hsl(var(--muted-foreground))"
              fontSize={11}
              fontFamily="var(--font-mono)"
              tickLine={false}
              axisLine={false}
              dy={10}
              strokeOpacity={0.6}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={11}
              fontFamily="var(--font-mono)"
              tickLine={false}
              axisLine={false}
              dx={-10}
              strokeOpacity={0.6}
              tickFormatter={(value) => `${value}`}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="glass-card rounded-xl px-4 py-3">
                      <div className="flex items-baseline gap-3">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                            Date
                          </span>
                          <span className="text-sm font-semibold text-foreground">
                            {payload[0].payload.date}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                            Prompts
                          </span>
                          <span className="metric-value text-sm font-bold text-primary">
                            {payload[0].value}
                          </span>
                        </div>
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
              stroke="hsl(var(--primary))"
              fill="url(#colorPrompts)"
              strokeWidth={2.5}
              dot={false}
              activeDot={{
                r: 4,
                fill: "hsl(var(--primary))",
                stroke: "hsl(var(--card))",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
