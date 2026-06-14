"use client";

import { Fragment, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Users as UsersIcon, DollarSign, Coins, AlertTriangle, ArrowUpDown, ChevronDown, ChevronRight } from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { SearchInput } from "@/components/common/search-input";
import { UserAvatar } from "@/components/common/user-avatar";
import { useUsersUsage, useToolStatus, useUserModels } from "@/lib/hooks/use-analytics";
import { useMemberEmail } from "@/lib/hooks/use-workspace";
import type { UserUsageRow } from "@/lib/services/analytics.service";

const FG = "var(--brutalist-fg)";
const MUTED = "var(--brutalist-muted)";
const ACCENT = "var(--brutalist-accent)";
const cardStyle = { backgroundColor: "var(--brutalist-bg)", borderColor: "var(--brutalist-border)" };
const barStyle = { backgroundColor: "var(--brutalist-grid)", borderColor: "var(--brutalist-border)" };

const STATUS_META: Record<string, { label: string; color: string }> = {
  approved: { label: "Approved", color: "#3d7d4d" },
  shadow: { label: "Shadow", color: "#8b5b5b" },
  unknown: { label: "Unknown", color: "#787870" },
};

type SortKey = keyof Pick<
  UserUsageRow,
  "userId" | "eventCount" | "costUsd" | "tokens" | "co2g" | "modelCount" | "shadowCount"
>;

const COLUMNS: { key: SortKey; label: string; align: "left" | "right" }[] = [
  { key: "userId", label: "User", align: "left" },
  { key: "eventCount", label: "Events", align: "right" },
  { key: "costUsd", label: "Cost", align: "right" },
  { key: "tokens", label: "Tokens", align: "right" },
  { key: "co2g", label: "CO2", align: "right" },
  { key: "modelCount", label: "Models", align: "right" },
  { key: "shadowCount", label: "Shadow", align: "right" },
];

export default function UsersPage() {
  const { data: users, isLoading } = useUsersUsage();
  const { data: toolStatus } = useToolStatus();

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "costUsd", dir: "desc" });
  const [expanded, setExpanded] = useState<string | null>(null);

  const emailFor = useMemberEmail();
  // Key everything by id under the hood, but carry the email for display.
  const rows = useMemo(
    () => (users ?? []).map((u) => ({ ...u, email: emailFor(u.userId) })),
    [users, emailFor],
  );

  const kpis = useMemo(() => {
    const totalCost = rows.reduce((s, r) => s + r.costUsd, 0);
    const totalTokens = rows.reduce((s, r) => s + r.tokens, 0);
    const shadowUsers = rows.filter((r) => r.shadowCount > 0).length;
    return {
      activeUsers: rows.length,
      totalCost,
      avgCost: rows.length ? totalCost / rows.length : 0,
      totalTokens,
      shadowUsers,
    };
  }, [rows]);

  const topByCost = useMemo(
    () => [...rows].sort((a, b) => b.costUsd - a.costUsd).slice(0, 10).reverse(),
    [rows],
  );

  const visibleRows = useMemo(() => {
    const filtered = rows.filter((r) => r.email.toLowerCase().includes(search.toLowerCase()));
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      if (typeof av === "string" && typeof bv === "string") return av.localeCompare(bv) * dir;
      return ((av as number) - (bv as number)) * dir;
    });
  }, [rows, search, sort]);

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }));

  const statusData = (toolStatus ?? []).map((s) => ({
    ...s,
    label: STATUS_META[s.status]?.label ?? s.status,
    color: STATUS_META[s.status]?.color ?? ACCENT,
  }));

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* HEADER */}
        <div>
          <div className="flex items-center gap-3">
            <UsersIcon className="h-7 w-7" style={{ color: ACCENT }} />
            <h1 className="text-3xl font-bold tracking-tight" style={{ color: FG }}>
              Users
            </h1>
          </div>
          <p className="text-xs tracking-widest mt-2" style={{ color: MUTED }}>
            AI usage and shadow-tool exposure by user
          </p>
        </div>

        {/* KPI CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-px" style={{ backgroundColor: "var(--brutalist-border)" }}>
          <Kpi icon={UsersIcon} label="Active Users" value={kpis.activeUsers} loading={isLoading} />
          <Kpi icon={DollarSign} label="Total Cost" value={`$${kpis.totalCost.toFixed(2)}`} loading={isLoading} />
          <Kpi icon={DollarSign} label="Avg / User" value={`$${kpis.avgCost.toFixed(2)}`} loading={isLoading} />
          <Kpi icon={Coins} label="Total Tokens" value={kpis.totalTokens.toLocaleString()} loading={isLoading} />
          <Kpi icon={AlertTriangle} label="Shadow Users" value={kpis.shadowUsers} loading={isLoading} accent />
        </div>

        {/* CHARTS: top users by cost + tool-status donut */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 border-2" style={cardStyle}>
            <div className="p-5 border-b-2" style={barStyle}>
              <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>TOP USERS BY COST</h2>
              <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>Highest AI spend</p>
            </div>
            <div className="p-5">
              {isLoading ? (
                <div className="h-[320px] animate-pulse" style={{ backgroundColor: "var(--brutalist-grid)" }} />
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={topByCost} layout="vertical" margin={{ left: 12, right: 16 }}>
                    <XAxis type="number" stroke={MUTED} fontSize={11} tickLine={false} axisLine={false}
                      tickFormatter={(v) => `$${v}`} />
                    <YAxis type="category" dataKey="email" stroke={MUTED} fontSize={11} width={140}
                      tickLine={false} axisLine={false} />
                    <Tooltip
                      cursor={{ fill: "var(--brutalist-grid)" }}
                      content={({ active, payload }) =>
                        active && payload?.length ? (
                          <div className="border-2 p-3 text-xs" style={{ ...barStyle, borderColor: ACCENT }}>
                            <div style={{ color: FG }} className="font-bold">{payload[0].payload.email}</div>
                            <div style={{ color: ACCENT }} className="font-mono mt-1">
                              ${Number(payload[0].value).toFixed(2)} · {payload[0].payload.eventCount} events
                            </div>
                          </div>
                        ) : null
                      }
                    />
                    <Bar dataKey="costUsd" fill={ACCENT} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="border-2" style={cardStyle}>
            <div className="p-5 border-b-2" style={barStyle}>
              <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>TOOL STATUS</h2>
              <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>Approved vs shadow</p>
            </div>
            <div className="p-5">
              {statusData.length === 0 ? (
                <div className="h-[260px] animate-pulse" style={{ backgroundColor: "var(--brutalist-grid)" }} />
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={statusData} dataKey="count" nameKey="label" cx="50%" cy="50%"
                        innerRadius={55} outerRadius={85} paddingAngle={2}>
                        {statusData.map((s) => (
                          <Cell key={s.status} fill={s.color} stroke="var(--brutalist-bg)" strokeWidth={2} />
                        ))}
                      </Pie>
                      <Tooltip
                        content={({ active, payload }) =>
                          active && payload?.length ? (
                            <div className="border-2 p-2 text-xs" style={{ ...barStyle, borderColor: ACCENT }}>
                              <span style={{ color: FG }} className="font-bold">
                                {payload[0].name}: {payload[0].value}
                              </span>
                            </div>
                          ) : null
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2 mt-3">
                    {statusData.map((s) => (
                      <div key={s.status} className="flex items-center justify-between text-xs tracking-widest">
                        <span className="flex items-center gap-2" style={{ color: MUTED }}>
                          <span className="inline-block h-3 w-3" style={{ backgroundColor: s.color }} />
                          {s.label.toUpperCase()}
                        </span>
                        <span className="font-mono font-bold" style={{ color: FG }}>{s.count}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* LEADERBOARD */}
        <div className="border-2" style={cardStyle}>
          <div className="p-5 border-b-2 flex flex-col md:flex-row md:items-center md:justify-between gap-3" style={barStyle}>
            <div>
              <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
                LEADERBOARD {users ? `[ ${rows.length} ]` : ""}
              </h2>
              <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>Per-user AI usage</p>
            </div>
            <SearchInput placeholder="FILTER BY USER..." value={search} onChange={setSearch} className="md:w-72" />
          </div>
          {isLoading ? (
            <div className="p-5 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-10 animate-pulse" style={{ backgroundColor: "var(--brutalist-grid)" }} />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    {COLUMNS.map((c) => (
                      <th key={c.key} style={{ textAlign: c.align, cursor: "pointer", userSelect: "none" }}
                        onClick={() => toggleSort(c.key)}>
                        <span className={`inline-flex items-center gap-1 ${c.align === "right" ? "flex-row-reverse" : ""}`}>
                          {c.label}
                          <ArrowUpDown className="h-3 w-3" style={{ opacity: sort.key === c.key ? 1 : 0.3 }} />
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((u) => {
                    const isOpen = expanded === u.userId;
                    return (
                      <Fragment key={u.userId}>
                        <tr
                          onClick={() => setExpanded(isOpen ? null : u.userId)}
                          style={{ cursor: "pointer" }}
                        >
                          <td>
                            <div className="flex items-center gap-2">
                              {isOpen ? (
                                <ChevronDown className="h-4 w-4 shrink-0" style={{ color: ACCENT }} />
                              ) : (
                                <ChevronRight className="h-4 w-4 shrink-0" style={{ color: MUTED }} />
                              )}
                              <UserAvatar name={u.email} />
                              <span style={{ fontWeight: 600, color: FG }}>{u.email}</span>
                            </div>
                          </td>
                          <td style={{ textAlign: "right", fontFamily: "monospace" }}>{u.eventCount}</td>
                          <td style={{ textAlign: "right", fontFamily: "monospace", color: ACCENT, fontWeight: 700 }}>
                            ${u.costUsd.toFixed(2)}
                          </td>
                          <td style={{ textAlign: "right", fontFamily: "monospace" }}>{u.tokens.toLocaleString()}</td>
                          <td style={{ textAlign: "right", fontFamily: "monospace" }}>{u.co2g.toFixed(1)}g</td>
                          <td style={{ textAlign: "right", fontFamily: "monospace" }}>{u.modelCount}</td>
                          <td style={{ textAlign: "right" }}>
                            {u.shadowCount > 0 ? (
                              <span className="font-mono font-bold" style={{ color: "#8b5b5b" }}>■ {u.shadowCount}</span>
                            ) : (
                              <span className="font-mono" style={{ color: MUTED }}>0</span>
                            )}
                          </td>
                        </tr>
                        {isOpen && (
                          <tr>
                            <td colSpan={COLUMNS.length} style={{ padding: 0 }}>
                              <UserModelsPanel userId={u.userId} email={u.email} totalCost={u.costUsd} />
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                  {visibleRows.length === 0 && (
                    <tr>
                      <td colSpan={COLUMNS.length} style={{ textAlign: "center", color: MUTED, padding: "2rem" }}>
                        NO USERS MATCH
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

function UserModelsPanel({ userId, email, totalCost }: { userId: string; email: string; totalCost: number }) {
  const { data: models, isLoading } = useUserModels(userId);

  return (
    <div className="p-5" style={{ backgroundColor: "var(--brutalist-grid)", borderTop: `1px solid var(--brutalist-accent)` }}>
      <div className="text-xs font-bold tracking-widest mb-3" style={{ color: MUTED }}>
        MODELS USED BY {email.toUpperCase()}
      </div>
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-8 animate-pulse" style={{ backgroundColor: "var(--brutalist-bg)" }} />
          ))}
        </div>
      ) : !models || models.length === 0 ? (
        <div className="text-xs tracking-widest" style={{ color: MUTED }}>NO MODEL DATA</div>
      ) : (
        <div className="space-y-2">
          {models.map((m) => {
            const pct = totalCost > 0 ? (m.costUsd / totalCost) * 100 : 0;
            return (
              <div
                key={m.model}
                className="flex items-center gap-4 px-3 py-2 border"
                style={{ backgroundColor: "var(--brutalist-bg)", borderColor: "var(--brutalist-border)" }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold tracking-widest truncate" style={{ color: FG }}>
                      {m.model}
                    </span>
                    {m.provider && (
                      <span className="text-xs tracking-widest" style={{ color: MUTED }}>
                        {m.provider.toUpperCase()}
                      </span>
                    )}
                  </div>
                  {/* cost-share bar */}
                  <div className="mt-1 h-1.5 w-full" style={{ backgroundColor: "var(--brutalist-border)" }}>
                    <div className="h-full" style={{ width: `${pct}%`, backgroundColor: ACCENT }} />
                  </div>
                </div>
                <div className="text-right shrink-0" style={{ minWidth: "4rem" }}>
                  <div className="font-mono font-bold text-sm" style={{ color: ACCENT }}>${m.costUsd.toFixed(2)}</div>
                  <div className="font-mono" style={{ fontSize: "10px", color: MUTED }}>{pct.toFixed(0)}%</div>
                </div>
                <div className="text-right shrink-0 font-mono" style={{ fontSize: "11px", color: MUTED, minWidth: "5rem" }}>
                  {m.count} calls<br />{m.tokens.toLocaleString()} tok
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  loading,
  accent,
}: {
  icon: typeof UsersIcon;
  label: string;
  value: string | number;
  loading?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="p-4" style={{ backgroundColor: "var(--brutalist-bg)" }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold tracking-widest" style={{ color: MUTED }}>{label}</span>
        <Icon className="h-4 w-4" style={{ color: accent ? "#8b5b5b" : ACCENT }} />
      </div>
      {loading ? (
        <div className="h-7 w-16 animate-pulse" style={{ backgroundColor: "var(--brutalist-grid)" }} />
      ) : (
        <div className="text-2xl font-bold font-mono" style={{ color: accent ? "#8b5b5b" : FG }}>{value}</div>
      )}
    </div>
  );
}
