"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { modelUsage } from "@/lib/mock";

const COLORS = [
  "#10b981", // emerald
  "#f97316", // orange
  "#3b82f6", // blue
  "#a855f7", // purple
  "#ec4899", // pink
];

export function ModelDistribution() {
  const data = modelUsage.map((model, index) => ({
    name: model.model,
    value: model.requests,
    color: COLORS[index % COLORS.length],
    percentage: model.share
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Model Distribution</CardTitle>
        <CardDescription>Requests by AI model</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={120}
              paddingAngle={2}
              dataKey="value"
              label={(entry: any) => `${entry.name} (${entry.percentage}%)`}
              labelLine={{
                stroke: "hsl(var(--foreground))",
                strokeWidth: 1,
              }}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  stroke="hsl(var(--background))"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-lg border bg-card p-3 shadow-lg">
                      <div className="flex flex-col gap-2">
                        <span className="text-sm font-medium text-foreground">
                          {payload[0].name}
                        </span>
                        <div className="flex items-center gap-2">
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: payload[0].payload.color }}
                          />
                          <span className="text-sm text-muted-foreground">
                            {payload[0].value?.toLocaleString()} requests
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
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
