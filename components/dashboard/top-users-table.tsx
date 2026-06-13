"use client";

import { useState } from "react";
import Link from "next/link";
import { UserAvatar } from "@/components/user-avatar";
import { RiskBadge } from "@/components/risk-badge";
import { useDashboardTopUsers } from "@/lib/hooks/use-dashboard";
import { RiskLevel } from "@/lib/types";

export function TopUsersTable() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { data: topUsers, isLoading } = useDashboardTopUsers(30, 10);

  const getRiskLevel = (score: number): RiskLevel => {
    if (score >= 60) return "high";
    if (score >= 30) return "medium";
    return "low";
  };

  if (isLoading || !topUsers) {
    return (
      <div
        className="border overflow-hidden animate-pulse"
        style={{
          backgroundColor: "var(--brutalist-bg)",
          borderColor: "var(--brutalist-border)",
          height: "400px",
        }}
      />
    );
  }

  return (
    <div
      className="border overflow-hidden"
      style={{
        backgroundColor: "var(--brutalist-bg)",
        borderColor: "var(--brutalist-border)",
      }}
    >
      <div className="overflow-x-auto">
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ backgroundColor: "var(--brutalist-grid)" }}>
              <th
                style={{
                  padding: "1rem",
                  textAlign: "left",
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "var(--brutalist-fg)",
                  borderBottom: "1px solid var(--brutalist-border)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >
                User
              </th>
              <th
                style={{
                  padding: "1rem",
                  textAlign: "left",
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "var(--brutalist-fg)",
                  borderBottom: "1px solid var(--brutalist-border)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >
                Team
              </th>
              <th
                style={{
                  padding: "1rem",
                  textAlign: "right",
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "var(--brutalist-fg)",
                  borderBottom: "1px solid var(--brutalist-border)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >
                Prompts
              </th>
              <th
                style={{
                  padding: "1rem",
                  textAlign: "right",
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "var(--brutalist-fg)",
                  borderBottom: "1px solid var(--brutalist-border)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >
                Risk
              </th>
            </tr>
          </thead>
          <tbody>
            {topUsers.map((user, idx) => (
              <tr
                key={user.id}
                style={{
                  backgroundColor:
                    hoveredId === user.id
                      ? "rgba(107, 91, 149, 0.1)"
                      : idx % 2 === 0
                      ? "var(--brutalist-grid)"
                      : "var(--brutalist-bg)",
                  borderBottom: "1px solid var(--brutalist-border)",
                  transition: "background-color 0.2s",
                  cursor: "pointer",
                }}
                onMouseEnter={() => setHoveredId(user.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <td style={{ padding: "1rem", fontSize: "13px", color: "var(--brutalist-fg)" }}>
                  <Link
                    href={`/users/${user.id}`}
                    className="flex items-center gap-3 hover:underline"
                  >
                    <UserAvatar name={user.name} avatar={user.avatar} />
                    <div>
                      <div style={{ fontWeight: "600" }}>{user.name}</div>
                      <div style={{ fontSize: "11px", color: "var(--brutalist-muted)" }}>
                        {user.email}
                      </div>
                    </div>
                  </Link>
                </td>
                <td
                  style={{
                    padding: "1rem",
                    fontSize: "12px",
                    color: "var(--brutalist-muted)",
                  }}
                >
                  {user.team}
                </td>
                <td
                  style={{
                    padding: "1rem",
                    textAlign: "right",
                    fontSize: "12px",
                    fontFamily: "monospace",
                    color: "var(--brutalist-fg)",
                  }}
                >
                  {user.totalPrompts}
                </td>
                <td
                  style={{
                    padding: "1rem",
                    textAlign: "right",
                  }}
                >
                  <RiskBadge level={getRiskLevel(user.riskScore)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
