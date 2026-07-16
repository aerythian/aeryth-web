import type { Plan } from '@/types';

export interface PlanQuota {
  plan: Plan;
  quotaUsers: number | null; // null = unlimited / seat-based
  quotaTokensMonth: number | null;
  retentionDays: number | null;
  features: string;
}

/** Plan -> quota mapping (PRD §3ter.5). Mirrors backend PLAN_QUOTAS. */
export const PLAN_QUOTAS: Record<Plan, PlanQuota> = {
  free: { plan: 'free', quotaUsers: 1, quotaTokensMonth: 10_000_000, retentionDays: 7, features: 'Visibility only' },
  starter: {
    plan: 'starter',
    quotaUsers: 25,
    quotaTokensMonth: 100_000_000,
    retentionDays: 30,
    features: '+ Optimization, alerts, export',
  },
  business: {
    plan: 'business',
    quotaUsers: null,
    quotaTokensMonth: 1_000_000_000,
    retentionDays: 390,
    features: '+ Shadow AI, team attribution, chargeback',
  },
  enterprise: {
    plan: 'enterprise',
    quotaUsers: null,
    quotaTokensMonth: null,
    retentionDays: 395,
    features: '+ DPO console, RAG perso/pro, kill-switch',
  },
};

/** Tiers low -> high; used to rank upgrades vs downgrades. */
export const PLAN_ORDER: Plan[] = ['free', 'starter', 'business', 'enterprise'];
