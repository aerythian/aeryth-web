"use client";

import { MetricCard } from "@/components/metric-card";
import { Users, MessageSquare, MessageCircle, Database, AlertTriangle, ShieldAlert } from "lucide-react";
import { users, prompts, modelUsage, riskEvents } from "@/lib/mock";

export function KPICards() {
  const activeUsers = users.filter(u => {
    const lastActivity = new Date(u.lastActivity);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return lastActivity >= thirtyDaysAgo;
  }).length;

  const totalPrompts = prompts.length;

  const totalConversations = new Set(prompts.map(p => p.conversationId)).size;

  const modelsUsed = modelUsage.length;

  const sensitivePrompts = prompts.filter(p => p.riskLevel === "high" || p.riskLevel === "medium").length;

  const riskScore = Math.round((sensitivePrompts / totalPrompts) * 100);

  return (
    <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-4 auto-rows-fr">
      <div className="md:col-span-3 lg:col-span-4">
        <MetricCard
          title="Active Users (30d)"
          value={activeUsers}
          change="+12% from last month"
          icon={Users}
          trend="up"
        />
      </div>
      <div className="md:col-span-3 lg:col-span-5">
        <MetricCard
          title="Total Prompts"
          value={totalPrompts.toLocaleString()}
          change="+18% from last month"
          icon={MessageSquare}
          trend="up"
        />
      </div>
      <div className="md:col-span-3 lg:col-span-3">
        <MetricCard
          title="Models Used"
          value={modelsUsed}
          icon={Database}
        />
      </div>
      <div className="md:col-span-3 lg:col-span-4">
        <MetricCard
          title="Total Conversations"
          value={totalConversations}
          change="+8% from last month"
          icon={MessageCircle}
          trend="up"
        />
      </div>
      <div className="md:col-span-3 lg:col-span-4">
        <MetricCard
          title="Sensitive Prompts"
          value={sensitivePrompts}
          change={`${((sensitivePrompts / totalPrompts) * 100).toFixed(1)}% of total`}
          icon={AlertTriangle}
          trend="down"
        />
      </div>
      <div className="md:col-span-3 lg:col-span-4">
        <MetricCard
          title="Risk Score"
          value={`${riskScore}/100`}
          change="Medium risk level"
          icon={ShieldAlert}
          trend="neutral"
        />
      </div>
    </div>
  );
}
