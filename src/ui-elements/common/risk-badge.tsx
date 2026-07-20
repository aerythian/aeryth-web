import { RiskLevel } from '@/types';
import { useIntl } from 'react-intl';

interface RiskBadgeProps {
  level: RiskLevel;
  className?: string;
}

export function RiskBadge({ level, className }: RiskBadgeProps) {
  const intl = useIntl();
  const glyph = level === 'low' ? '□' : level === 'medium' ? '▨' : '■';

  return (
    <span
      style={{
        display: 'inline-block',
        backgroundColor: level === 'high' ? 'var(--brutalist-fg)' : 'var(--brutalist-grid)',
        color: level === 'high' ? 'var(--brutalist-bg)' : 'var(--brutalist-fg)',
        border: '1px solid var(--brutalist-fg)',
        padding: '0.25rem 0.5rem',
        fontSize: '10px',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        fontFamily: 'monospace',
      }}
      className={className}
    >
      {glyph}{' '}
      {level === 'low'
        ? intl.formatMessage({ defaultMessage: 'LOW' })
        : level === 'medium'
          ? intl.formatMessage({ defaultMessage: 'MEDIUM' })
          : intl.formatMessage({ defaultMessage: 'HIGH' })}
    </span>
  );
}
