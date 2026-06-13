"use client";

import { Users, MessageSquare, Database, DollarSign, Leaf, AlertTriangle } from "lucide-react";
import { useAnalyticsSummary } from "@/lib/hooks/use-analytics";

export function KPICards() {
  const { data: summary, isLoading } = useAnalyticsSummary();

  if (isLoading || !summary) {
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
    { label: "Active Users", value: summary.activeUsers, icon: Users },
    { label: "Total Events", value: summary.eventCount.toLocaleString(), icon: MessageSquare },
    { label: "Models Used", value: summary.byModel.length, icon: Database },
    { label: "Total Cost", value: `$${summary.totalCostUsd.toFixed(2)}`, icon: DollarSign },
    { label: "CO2 Impact", value: `${summary.totalCo2g.toFixed(1)}g`, icon: Leaf },
    { label: "Shadow Tools", value: summary.shadowToolCount, icon: AlertTriangle },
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
