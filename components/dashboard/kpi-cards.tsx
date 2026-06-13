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

  const cards = [
    { label: "Active Users", value: activeUsers, icon: Users, trend: "+12%" },
    { label: "Total Prompts", value: totalPrompts, icon: MessageSquare, trend: "+18%" },
    { label: "Conversations", value: totalConversations, icon: MessageCircle, trend: "+8%" },
    { label: "Models", value: modelsUsed, icon: Database },
    { label: "At Risk", value: sensitivePrompts, icon: AlertTriangle },
    { label: "Risk Score", value: `${riskScore}%`, icon: ShieldAlert },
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
