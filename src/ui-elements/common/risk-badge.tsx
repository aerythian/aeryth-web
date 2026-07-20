import { RiskLevel } from '@/types';
import { useIntl } from 'react-intl';

interface RiskBadgeProps {
  level: RiskLevel;
  className?: string;
}

export function RiskBadge({ level, className }: RiskBadgeProps) {
  const intl = useIntl();
  // Light mode colors
  let bg = 'rgba(61, 125, 77, 0.1)';
  let color = 'var(--brutalist-muted)';
  let border = 'var(--brutalist-border)';

  // Dark mode colors will be handled by CSS with [data-theme="dark"]
  if (level === 'medium') {
    bg = 'rgba(168, 125, 61, 0.1)';
    color = 'var(--brutalist-fg)';
    border = 'var(--brutalist-muted)';
  } else if (level === 'high') {
    bg = 'rgba(139, 91, 91, 0.1)';
    color = 'var(--brutalist-fg)';
    border = 'var(--brutalist-fg)';
  }

  return (
    <span
      style={{
        display: 'inline-block',
        backgroundColor: bg,
        color: color,
        border: `1px solid ${border}`,
        padding: '0.25rem 0.5rem',
        fontSize: '10px',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        fontFamily: 'monospace',
      }}
      className={className}
    >
      ■{' '}
      {level === 'low'
        ? intl.formatMessage({ defaultMessage: 'LOW' })
        : level === 'medium'
          ? intl.formatMessage({ defaultMessage: 'MEDIUM' })
          : intl.formatMessage({ defaultMessage: 'HIGH' })}
    </span>
  );
}
