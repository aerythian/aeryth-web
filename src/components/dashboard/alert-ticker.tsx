import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ShieldAlert,
  Gauge,
  UserX,
  Activity,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  Pause,
  Play,
} from 'lucide-react';
import { useRiskSummary, useAnalyticsSummary } from '@/app/hooks/use-analytics';
import { useAccount } from '@/app/hooks/use-workspace';
import { PLAN_QUOTAS } from '@/core/plans';

type Severity = 'critical' | 'high' | 'medium' | 'info';

interface Alert {
  id: string;
  severity: Severity;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  message: string;
  href: string;
}

const PAUSE_KEY = 'alert-ticker-paused';
const PAUSE_TTL_MS = 24 * 60 * 60 * 1000; // persist the play/pause choice for 24h

const SEV_COLOR: Record<Severity, string> = {
  critical: '#8b5b5b',
  high: '#a87d3d',
  medium: '#5b7a8b',
  info: 'var(--brutalist-accent)',
};

const fmtUsd = (n: number) => `$${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const fmtNum = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(1)}K` : `${n}`;
const pct = (x: number) => `${Math.round(x * 100)}%`;

/** Sliding alert banner — derives real governance alerts from already-loaded dashboard data. */
export function AlertTicker() {
  const { data: risk } = useRiskSummary();
  const { data: summary } = useAnalyticsSummary();
  const { data: account } = useAccount();

  const alerts = useMemo<Alert[]>(() => {
    const out: Alert[] = [];

    // 1 — Shadow AI (unauthorized egress).
    if (risk && risk.shadowEvents > 0) {
      out.push({
        id: 'shadow',
        severity: risk.shadowShare >= 0.2 ? 'critical' : 'high',
        icon: ShieldAlert,
        message: `Shadow AI — ${fmtNum(risk.shadowEvents)} unauthorized call${risk.shadowEvents > 1 ? 's' : ''} from ${risk.shadowHosts} host${risk.shadowHosts > 1 ? 's' : ''} (${pct(risk.shadowShare)} of traffic · ${fmtUsd(risk.shadowCostUsd)})`,
        href: '/risk',
      });
    }

    // 2 — Plan token quota nearing/over limit.
    if (account && summary) {
      const quota = PLAN_QUOTAS[account.plan]?.quotaTokensMonth ?? null;
      if (quota) {
        const used = summary.totalTokens / quota;
        if (used >= 0.8) {
          out.push({
            id: 'quota',
            severity: used >= 1 ? 'critical' : 'high',
            icon: Gauge,
            message:
              used >= 1
                ? `Token quota exceeded — ${pct(used)} of the ${account.plan.toUpperCase()} plan limit used this month`
                : `Token usage at ${pct(used)} of the ${account.plan.toUpperCase()} plan quota`,
            href: '/pricing',
          });
        }
      }
    }

    // 3 — High personal-use share (compliance / RGPD).
    if (risk && risk.personalUseShare >= 0.15) {
      out.push({
        id: 'personal',
        severity: 'medium',
        icon: UserX,
        message: `${pct(risk.personalUseShare)} of prompts classified as personal use — review attribution`,
        href: '/prompts',
      });
    }

    // 4 — Always-present neutral pulse so the bar never looks broken.
    if (summary) {
      out.push({
        id: 'pulse',
        severity: 'info',
        icon: Activity,
        message: `${fmtNum(summary.eventCount)} calls tracked · ${fmtUsd(summary.totalCostUsd)} · ${summary.activeUsers} active user${summary.activeUsers > 1 ? 's' : ''} · ${(summary.totalCo2g / 1000).toFixed(1)} kg CO₂`,
        href: '/insights',
      });
    }

    return out;
  }, [risk, summary, account]);

  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false); // transient pause while pointer is over
  const [manualPaused, setManualPaused] = useState(false); // explicit play/pause, persisted 24h
  const [dismissed, setDismissed] = useState(false);

  // Restore the persisted play/pause choice (valid for 24h).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(PAUSE_KEY);
      if (!raw) return;
      const { paused, ts } = JSON.parse(raw) as { paused?: boolean; ts?: number };
      if (typeof paused === 'boolean' && typeof ts === 'number' && Date.now() - ts < PAUSE_TTL_MS) {
        setManualPaused(paused);
      } else {
        localStorage.removeItem(PAUSE_KEY); // expired
      }
    } catch {
      // ignore malformed storage
    }
  }, []);

  const togglePause = () =>
    setManualPaused((p) => {
      const next = !p;
      try {
        localStorage.setItem(PAUSE_KEY, JSON.stringify({ paused: next, ts: Date.now() }));
      } catch {
        // storage unavailable — still toggle in-memory
      }
      return next;
    });

  // Keep index in range when the alert set changes.
  useEffect(() => {
    if (index >= alerts.length) setIndex(0);
  }, [alerts.length, index]);

  // Auto-advance unless explicitly paused, hovered, or there's nothing to cycle.
  useEffect(() => {
    if (manualPaused || hovered || alerts.length <= 1) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % alerts.length), 4500);
    return () => clearInterval(t);
  }, [manualPaused, hovered, alerts.length]);

  if (dismissed || alerts.length === 0) return null;

  const allClear = alerts.length === 1 && alerts[0].id === 'pulse';
  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + alerts.length) % alerts.length);

  return (
    <div
      className="flex items-center gap-2 flex-1 min-w-0 h-full px-3 border-x-2"
      style={{ borderColor: 'var(--brutalist-border)', backgroundColor: 'var(--brutalist-bg)' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* LABEL */}
      <div className="flex items-center gap-1.5 shrink-0">
        {allClear ? (
          <CheckCircle2 className="h-4 w-4" style={{ color: '#3d7d4d' }} />
        ) : (
          <AlertTriangle className="h-4 w-4" style={{ color: 'var(--brutalist-accent)' }} />
        )}
        <span
          className="text-9px font-bold tracking-widest hidden lg:inline"
          style={{ color: 'var(--brutalist-muted)' }}
        >
          {allClear ? 'ALL CLEAR' : 'ALERTS'}
        </span>
      </div>

      {/* SLIDING MESSAGES */}
      <div className="relative flex-1 overflow-hidden min-w-0">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {alerts.map((a) => {
            const Icon = a.icon;
            const color = SEV_COLOR[a.severity];
            return (
              <Link
                key={a.id}
                to={a.href}
                title={a.message}
                className="w-full shrink-0 flex items-center gap-2 pl-2 min-w-0"
                style={{ borderBottom: 'none', backgroundColor: 'transparent', borderLeft: `3px solid ${color}` }}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" style={{ color }} />
                <span className="text-xs font-medium tracking-wide truncate" style={{ color: 'var(--brutalist-fg)' }}>
                  {a.message}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* CONTROLS */}
      <div className="flex items-center gap-0.5 shrink-0">
        {alerts.length > 1 && (
          <>
            <button
              onClick={togglePause}
              aria-label={manualPaused ? 'Play alerts' : 'Pause alerts'}
              title={manualPaused ? 'Play' : 'Pause'}
              className="flex items-center justify-center h-6 w-6"
              style={{
                background: 'transparent',
                border: 'none',
                color: manualPaused ? 'var(--brutalist-accent)' : 'var(--brutalist-muted)',
              }}
            >
              {manualPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <button
              onClick={() => go(-1)}
              aria-label="Previous alert"
              className="flex items-center justify-center h-6 w-6"
              style={{ background: 'transparent', border: 'none', color: 'var(--brutalist-muted)' }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="hidden xl:flex items-center gap-1">
              {alerts.map((a, i) => (
                <button
                  key={a.id}
                  onClick={() => setIndex(i)}
                  aria-label={`Alert ${i + 1}`}
                  className="h-1.5 w-1.5"
                  style={{
                    backgroundColor: i === index ? 'var(--brutalist-accent)' : 'var(--brutalist-border)',
                    border: 'none',
                    padding: 0,
                  }}
                />
              ))}
            </div>
            <button
              onClick={() => go(1)}
              aria-label="Next alert"
              className="flex items-center justify-center h-6 w-6"
              style={{ background: 'transparent', border: 'none', color: 'var(--brutalist-muted)' }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
        <button
          onClick={() => setDismissed(true)}
          aria-label="Dismiss alerts"
          title="Dismiss"
          className="flex items-center justify-center h-6 w-6"
          style={{ background: 'transparent', border: 'none', color: 'var(--brutalist-muted)' }}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
