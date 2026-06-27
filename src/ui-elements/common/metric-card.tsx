import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
}

export function MetricCard({ title, value, change, icon: Icon, trend }: MetricCardProps) {
  const trendColor =
    trend === "up" ? "#5ba970" :
    trend === "down" ? "#8b5b5b" :
    "#787870";

  return (
    <div
      className="border-2 p-4"
      style={{
        backgroundColor: "var(--brutalist-bg)",
        borderColor: "var(--brutalist-border)",
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="text-xs font-bold tracking-widest"
          style={{ color: "var(--brutalist-muted)" }}
        >
          [ {title.toUpperCase()} ]
        </div>
        <Icon className="h-5 w-5" style={{ color: "var(--brutalist-accent)" }} />
      </div>

      <div
        className="text-3xl font-bold font-mono tracking-tight mb-2"
        style={{ color: "var(--brutalist-fg)" }}
      >
        {value}
      </div>

      {change && (
        <div
          className="text-9px font-bold tracking-widest font-mono"
          style={{ color: trendColor }}
        >
          ▸ {change.toUpperCase()}
        </div>
      )}
    </div>
  );
}
