import { useState } from 'react';
import { UserAvatar } from '@/ui-elements/common/user-avatar';
import { useAnalyticsSummary } from '@/app/hooks/use-analytics';
import { useTeamFilter } from '@/components/dashboard/team-filter';
import { useMemberEmail } from '@/app/hooks/use-workspace';
import { useIntl } from 'react-intl';

export function TopUsersTable() {
  const intl = useIntl();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { userIds } = useTeamFilter();
  const emailFor = useMemberEmail();
  const { data: summary, isLoading } = useAnalyticsSummary(userIds);

  if (isLoading || !summary) {
    return (
      <div
        className="border overflow-hidden animate-pulse"
        style={{
          backgroundColor: 'var(--brutalist-bg)',
          borderColor: 'var(--brutalist-border)',
          height: '400px',
        }}
      />
    );
  }

  const topUsers = summary.topUsers;

  return (
    <div
      className="border overflow-hidden"
      style={{
        backgroundColor: 'var(--brutalist-bg)',
        borderColor: 'var(--brutalist-border)',
      }}
    >
      <div className="overflow-x-auto">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--brutalist-grid)' }}>
              <th
                style={{
                  padding: '1rem',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: 'var(--brutalist-fg)',
                  borderBottom: '1px solid var(--brutalist-border)',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                }}
              >
                {intl.formatMessage({ defaultMessage: 'Rank' })}
              </th>
              <th
                style={{
                  padding: '1rem',
                  textAlign: 'left',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: 'var(--brutalist-fg)',
                  borderBottom: '1px solid var(--brutalist-border)',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                }}
              >
                {intl.formatMessage({ defaultMessage: 'User' })}
              </th>
              <th
                style={{
                  padding: '1rem',
                  textAlign: 'right',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: 'var(--brutalist-fg)',
                  borderBottom: '1px solid var(--brutalist-border)',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                }}
              >
                {intl.formatMessage({ defaultMessage: 'Total Cost' })}
              </th>
            </tr>
          </thead>
          <tbody>
            {topUsers.map((user, idx) => (
              <tr
                key={user.userId}
                style={{
                  backgroundColor:
                    hoveredId === user.userId
                      ? 'var(--brutalist-subtle)'
                      : idx % 2 === 0
                        ? 'var(--brutalist-grid)'
                        : 'var(--brutalist-bg)',
                  borderBottom: '1px solid var(--brutalist-border)',
                  transition: 'background-color 0.2s',
                  cursor: 'pointer',
                }}
                onMouseEnter={() => setHoveredId(user.userId)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <td
                  style={{
                    padding: '1rem',
                    fontSize: '13px',
                    color: 'var(--brutalist-fg)',
                    fontWeight: '600',
                  }}
                >
                  #{idx + 1}
                </td>
                <td style={{ padding: '1rem', fontSize: '13px', color: 'var(--brutalist-fg)' }}>
                  <div className="flex items-center gap-3">
                    <UserAvatar name={emailFor(user.userId)} />
                    <div>
                      <div style={{ fontWeight: '600' }}>{emailFor(user.userId)}</div>
                    </div>
                  </div>
                </td>
                <td
                  style={{
                    padding: '1rem',
                    textAlign: 'right',
                    fontSize: '14px',
                    fontFamily: 'monospace',
                    color: 'var(--brutalist-accent)',
                    fontWeight: '700',
                  }}
                >
                  {intl.formatNumber(user.costUsd, { style: 'currency', currency: 'USD' })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
