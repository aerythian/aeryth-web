"use client";

import { Users, MessageSquare, MessageCircle, Database, AlertTriangle, ShieldAlert } from "lucide-react";
import { useDashboardStats } from "@/lib/hooks/use-dashboard";

export function KPICards() {
  const { data: stats, isLoading } = useDashboardStats(30);

  if (isLoading || !stats) {
    return (
      <div className="space-y-4">
        {[...Array(6)].map((_, idx) => (
          <div
            key={idx}
            className="animate-pulse"
            style={{
              backgroundColor: "var(--brutalist-grid)",
              border: `1px solid var(--brutalist-border)`,
              padding: "1rem",
              height: "80px",
            }}
          />
        ))}
      </div>
    );
  }

  const cards = [
    { label: "Active Users", value: stats.activeUsers, icon: Users },
    { label: "Total Prompts", value: stats.totalPrompts.toLocaleString(), icon: MessageSquare },
    { label: "Conversations", value: stats.totalConversations.toLocaleString(), icon: MessageCircle },
    { label: "Models Used", value: stats.modelsUsed, icon: Database },
    { label: "At Risk", value: stats.sensitivePrompts, icon: AlertTriangle },
    { label: "Risk Score", value: `${stats.riskScore}%`, icon: ShieldAlert },
  ];

  return (
    <div className="space-y-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="group overflow-hidden transition-all duration-300 hover:scale-105"
            style={{
              backgroundColor: "var(--brutalist-grid)",
              border: `1px solid var(--brutalist-border)`,
              padding: "1rem",
            }}
          >
            <div className="flex items-start justify-between mb-3">
              <span
                className="text-xs font-semibold tracking-widest"
                style={{ color: "var(--brutalist-muted)" }}
              >
                {card.label}
              </span>
              <Icon className="h-4 w-4" style={{ color: "var(--brutalist-accent)" }} />
            </div>
            <div
              className="text-2xl font-bold font-mono"
              style={{ color: "var(--brutalist-fg)" }}
            >
              {card.value}
            </div>
            {card.trend && (
              <div
                className="text-xs mt-2"
                style={{ color: "var(--brutalist-accent)" }}
              >
                {card.trend}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
