import { ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useUserShadowHosts } from '@/app/hooks/use-analytics';
import { useTeamFilter } from './team-filter';

const FG = 'var(--brutalist-fg)';
const MUTED = 'var(--brutalist-muted)';
const RED = '#8b5b5b';
const GREEN = '#3d7d4d';
const card = { backgroundColor: 'var(--brutalist-bg)', borderColor: 'var(--brutalist-border)' };
const bar = { backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-border)' };

const fmtTok = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(0)}k` : `${n}`;

/** Personal shadow-AI exposure (dashboard, user view) — reuses the per-user shadow-hosts endpoint. */
export function MyRisk() {
  const { userIds } = useTeamFilter();
  const selfId = userIds?.[0] ?? null;
  const { data: hosts, isLoading } = useUserShadowHosts(selfId);
  const rows = hosts ?? [];

  return (
    <div className="border-2" style={card}>
      <div className="p-5 border-b-2" style={bar}>
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4" style={{ color: RED }} />
          <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
            MY SHADOW &amp; UNAPPROVED TOOLS
          </h2>
        </div>
        <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
          Unsanctioned AI you&apos;ve sent data to
        </p>
      </div>
      {isLoading ? (
        <div className="p-5 space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-10 animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="p-10 flex flex-col items-center justify-center text-center gap-2">
          <CheckCircle2 className="h-6 w-6" style={{ color: GREEN }} />
          <span className="text-xs font-bold tracking-widest" style={{ color: GREEN }}>
            NO SHADOW AI DETECTED
          </span>
          <span className="text-9px tracking-widest" style={{ color: MUTED }}>
            All your AI traffic went through sanctioned tools
          </span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--brutalist-grid)' }}>
                {['Tool / Host', 'Calls', 'Data Exposed', 'Cost'].map((h, i) => (
                  <th
                    key={h}
                    style={{
                      padding: '0.6rem 1rem',
                      textAlign: i === 0 ? 'left' : 'right',
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: FG,
                      borderBottom: `2px solid ${RED}`,
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr
                  key={r.host}
                  style={{
                    backgroundColor: idx % 2 === 0 ? 'var(--brutalist-grid)' : 'var(--brutalist-bg)',
                    borderBottom: '1px solid var(--brutalist-border)',
                  }}
                >
                  <td
                    style={{
                      padding: '0.6rem 1rem',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: FG,
                      fontFamily: 'monospace',
                    }}
                  >
                    {r.host}
                  </td>
                  <td
                    style={{
                      padding: '0.6rem 1rem',
                      textAlign: 'right',
                      fontFamily: 'monospace',
                      fontWeight: 700,
                      color: RED,
                    }}
                  >
                    {r.count}
                  </td>
                  <td style={{ padding: '0.6rem 1rem', textAlign: 'right', fontFamily: 'monospace', color: MUTED }}>
                    {fmtTok(r.tokensIn)} tok
                  </td>
                  <td
                    style={{
                      padding: '0.6rem 1rem',
                      textAlign: 'right',
                      fontFamily: 'monospace',
                      color: 'var(--brutalist-accent)',
                    }}
                  >
                    ${r.costUsd.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
