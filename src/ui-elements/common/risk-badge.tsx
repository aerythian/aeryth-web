import { RiskLevel } from '@/types';
import { useIntl } from 'react-intl';

interface RiskBadgeProps {
  level: RiskLevel;
  className?: string;
}

export function RiskBadge({ level, className }: RiskBadgeProps) {
  const intl = useIntl();
  const high = level === 'high';

  return (
    <span
      style={{
        display: 'inline-block',
        backgroundColor: high ? 'var(--brutalist-fg)' : 'var(--brutalist-grid)',
        color: high ? 'var(--brutalist-inverse)' : 'var(--brutalist-fg)',
        border: '2px solid var(--brutalist-border)',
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
