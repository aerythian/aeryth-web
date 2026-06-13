"use client";

import { AppLayout } from "@/components/layout/app-layout";
import { ModelBadge } from "@/components/common/model-badge";
import { MetricCard } from "@/components/common/metric-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { modelUsage, prompts, users } from "@/lib/mock";
import { Database, Users as UsersIcon, TrendingUp } from "lucide-react";

const COLORS = [
  "#10b981", // emerald
  "#f97316", // orange
  "#3b82f6", // blue
  "#a855f7", // purple
  "#ec4899", // pink
];

export default function ModelsPage() {
  const totalRequests = modelUsage.reduce((sum, model) => sum + model.requests, 0);
  const totalUsers = new Set(prompts.map(p => p.userId)).size;
  const avgDailyUsage = Math.round(totalRequests / 30);

  const trendData = modelUsage[0].trend.map((_, index) => {
    const dataPoint: Record<string, string | number> = { day: `Day ${index + 1}` };
    modelUsage.forEach(model => {
      dataPoint[model.model] = model.trend[index];
    });
    return dataPoint;
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Models</h1>
          <p className="text-muted-foreground">
            AI model usage and distribution across your organization
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <MetricCard
            title="Total Requests"
            value={totalRequests.toLocaleString()}
            change="+15% from last month"
            icon={Database}
            trend="up"
          />
          <MetricCard
            title="Total Users"
            value={totalUsers}
            icon={UsersIcon}
          />
          <MetricCard
            title="Avg Daily Usage"
            value={avgDailyUsage}
            change="requests per day"
            icon={TrendingUp}
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Model Distribution</CardTitle>
            <CardDescription>All AI models used in your organization</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Model</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead className="text-right">Requests</TableHead>
                  <TableHead className="text-right">Users</TableHead>
                  <TableHead className="text-right">Share %</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {modelUsage.map((model) => (
                  <TableRow key={model.model}>
                    <TableCell>
                      <ModelBadge model={model.model} provider={model.provider} />
                    </TableCell>
                    <TableCell className="font-medium">{model.provider}</TableCell>
                    <TableCell className="text-right">{model.requests.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{model.users}</TableCell>
                    <TableCell className="text-right">{model.share}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usage Trend</CardTitle>
            <CardDescription>Model usage over the last 2 weeks</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                  vertical={false}
                  strokeOpacity={0.5}
                />
                <XAxis
                  dataKey="day"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  dx={-10}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-lg border bg-card p-3 shadow-lg">
                          <div className="flex flex-col gap-2">
                            <span className="text-xs text-muted-foreground mb-1">
                              {payload[0].payload.day}
                            </span>
                            {payload.map((entry, index) => (
                              <div key={index} className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                  <div
                                    className="h-2 w-2 rounded-full"
                                    style={{ backgroundColor: COLORS[index] }}
                                  />
                                  <span className="text-sm text-foreground">
                                    {entry.name}
                                  </span>
                                </div>
                                <span className="text-sm font-medium text-foreground">
                                  {entry.value}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend
                  wrapperStyle={{
                    paddingTop: '20px',
                  }}
                  iconType="circle"
                />
                {modelUsage.map((model, index) => (
                  <Line
                    key={model.model}
                    type="monotone"
                    dataKey={model.model}
                    stroke={COLORS[index]}
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{
                      r: 5,
                      fill: COLORS[index],
                      stroke: "hsl(var(--background))",
                      strokeWidth: 2,
                    }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
