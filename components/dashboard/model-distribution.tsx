"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { modelUsage } from "@/lib/mock";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export function ModelDistribution() {
  const data = modelUsage.map((model, index) => ({
    name: model.model,
    value: model.requests,
    color: COLORS[index % COLORS.length],
    percentage: model.share
  }));

  return (
    <Card className="elevated-card">
      <CardHeader className="space-y-1 pb-4">
        <h3 className="text-lg font-semibold tracking-tight">Model Distribution</h3>
        <p className="text-sm text-muted-foreground">
          Requests by AI model
        </p>
      </CardHeader>
      <CardContent className="pb-6">
        <ResponsiveContainer width="100%" height={350}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={80}
              outerRadius={130}
              paddingAngle={3}
              dataKey="value"
              label={(entry: any) => {
                return (
                  <text
                    x={entry.x}
                    y={entry.y}
                    fill="hsl(var(--foreground))"
                    textAnchor={entry.x > entry.cx ? 'start' : 'end'}
                    dominantBaseline="central"
                    className="text-xs font-medium"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {`${entry.name.replace('GPT-', '')}`}
                  </text>
                );
              }}
              labelLine={{
                stroke: "hsl(var(--border))",
                strokeWidth: 1.5,
              }}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  stroke="hsl(var(--card))"
                  strokeWidth={3}
                  className="transition-opacity duration-300 hover:opacity-80"
                />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="glass-card rounded-xl px-4 py-3">
                      <div className="flex flex-col gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {payload[0].name}
                        </span>
                        <div className="flex items-center gap-2">
                          <div
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: payload[0].payload.color }}
                          />
                          <span className="metric-value text-sm text-muted-foreground">
                            {payload[0].value?.toLocaleString()} requests
                          </span>
                        </div>
                        <span className="metric-value text-xs font-medium text-primary">
                          {payload[0].payload.percentage}% of total
                        </span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
