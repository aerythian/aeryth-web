import type { ComponentType } from 'react';
import { colors } from '../tokens';

interface MetricProps {
  label: string;
  value: string | number;
  icon?: ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

/** A numbered, facade-like KPI bay with oversized tabular value. */
export function Metric({ label, value, icon: Icon }: MetricProps) {
  return (
    <div
      className="group overflow-hidden border-t-2 py-5 first:border-t-0"
      style={{ backgroundColor: colors.bg, borderColor: colors.border }}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="architectural-index" style={{ color: colors.muted }}>
          {label}
        </span>
        {Icon && <Icon className="h-5 w-5" style={{ color: colors.fg }} />}
      </div>
      <div className="text-4xl md:text-5xl font-bold font-mono tracking-[-0.08em]" style={{ color: colors.fg }}>
        {value}
      </div>
    </div>
  );
}

/** Loading placeholder matching the Metric footprint. */
export function MetricSkeleton() {
  return (
    <div
      className="animate-pulse"
      style={{
        backgroundColor: colors.grid,
        border: `1px solid ${colors.border}`,
        padding: '1rem',
        height: '80px',
      }}
    />
  );
}
