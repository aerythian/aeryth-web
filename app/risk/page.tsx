"use client";

import { AppLayout } from "@/components/layout/app-layout";
import { MetricCard } from "@/components/common/metric-card";
import { RiskBadge } from "@/components/common/risk-badge";
import { UserAvatar } from "@/components/common/user-avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { riskEvents, riskCategories, prompts, users } from "@/lib/mock";
import { AlertTriangle, ShieldAlert, Database, CheckCircle2 } from "lucide-react";
import { RiskLevel } from "@/lib/types";
import Link from "next/link";

export default function RiskCenterPage() {
  const sensitivePrompts = prompts.filter(p => p.riskLevel === "high" || p.riskLevel === "medium").length;

  const highRiskUsers = users.filter(u => u.riskScore >= 60).length;

  const externalModels = 5;

  const complianceScore = Math.round((1 - (sensitivePrompts / prompts.length)) * 100);

  const highRiskUsersData = [...users]
    .filter(u => u.riskScore >= 60)
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 10);

  const getRiskLevel = (score: number): RiskLevel => {
    if (score >= 60) return "high";
    if (score >= 30) return "medium";
    return "low";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Risk Center</h1>
          <p className="text-muted-foreground">
            Monitor and manage security risks across AI usage
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Sensitive Prompts"
            value={sensitivePrompts}
            change={`${((sensitivePrompts / prompts.length) * 100).toFixed(1)}% of total`}
            icon={AlertTriangle}
            trend="down"
          />
          <MetricCard
            title="High Risk Users"
            value={highRiskUsers}
            change={`${users.length - highRiskUsers} users in good standing`}
            icon={ShieldAlert}
            trend="neutral"
          />
          <MetricCard
            title="External Models Used"
            value={externalModels}
            icon={Database}
          />
          <MetricCard
            title="Compliance Score"
            value={`${complianceScore}%`}
            change={complianceScore >= 80 ? "Good" : complianceScore >= 60 ? "Fair" : "Needs attention"}
            icon={CheckCircle2}
            trend={complianceScore >= 80 ? "up" : complianceScore >= 60 ? "neutral" : "down"}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {riskCategories.map((category) => (
            <Card key={category.name}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-base font-medium">{category.name}</CardTitle>
                <RiskBadge level={category.severity} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{category.count}</div>
                <p className="text-xs text-muted-foreground mt-1">{category.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>High Risk Users</CardTitle>
            <CardDescription>Users with elevated risk scores requiring attention</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead className="text-right">Prompts</TableHead>
                  <TableHead className="text-right">Risk Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {highRiskUsersData.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <Link
                        href={`/users/${user.id}`}
                        className="flex items-center gap-3 hover:underline"
                      >
                        <UserAvatar name={user.name} avatar={user.avatar} />
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>{user.team}</TableCell>
                    <TableCell className="text-right">{user.totalPrompts}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-sm">{user.riskScore}</span>
                        <RiskBadge level={getRiskLevel(user.riskScore)} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Risk Events</CardTitle>
            <CardDescription>Latest security incidents and concerns</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {riskEvents.map((event) => {
                const user = users.find(u => u.id === event.userId);
                return (
                  <div
                    key={event.id}
                    className="flex items-start gap-4 rounded-lg border p-4"
                  >
                    <div className="rounded-full bg-destructive/10 p-2">
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{event.category}</p>
                        <div className="flex items-center gap-2">
                          <RiskBadge level={event.severity} />
                          {event.resolved && (
                            <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                              Resolved
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{event.description}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{user?.name || 'Unknown User'}</span>
                        <span>•</span>
                        <span>{formatDate(event.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
