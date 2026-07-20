import type { ComponentType } from 'react';
import { colors } from '../tokens';

interface MetricProps {
  label: string;
  value: string | number;
  icon?: ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

/** A single KPI cell: caps label + mono value, with an optional accent icon. */
export function Metric({ label, value, icon: Icon }: MetricProps) {
  return (
    <div
      className="group overflow-hidden transition-colors duration-100 hover:bg-[var(--brutalist-bg)]"
      style={{ backgroundColor: colors.grid, border: `1px solid ${colors.border}`, padding: '1rem' }}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-sm font-medium tracking-tight" style={{ color: colors.muted }}>
          {label}
        </span>
        {Icon && <Icon className="h-4 w-4" style={{ color: colors.accent }} />}
      </div>
      <div className="text-3xl font-semibold font-mono tracking-[-0.05em]" style={{ color: colors.fg }}>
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
