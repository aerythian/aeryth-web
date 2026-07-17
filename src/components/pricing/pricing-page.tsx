import { Check, Zap } from 'lucide-react';
import { useAccount, useSetPlan } from '@/app/hooks/use-workspace';
import type { Plan } from '@/types';
import { PLAN_ORDER } from '@/core/plans';
import { grid, accentBtn, ghostBtn } from '@/ui-elements/brutalist';
import { Card } from '@/ui-elements';
import { useIntl } from 'react-intl';

interface Tier {
  plan: Plan;
  price: number | null;
  tagline: string;
  features: string[];
}

export function PricingPage() {
  const intl = useIntl();
  const { data: account } = useAccount();
  const setPlan = useSetPlan();
  const current = account?.plan ?? 'free';
  const tiers: Tier[] = [
    {
      plan: 'free',
      price: 0,
      tagline: intl.formatMessage({ defaultMessage: 'See your consumption' }),
      features: [
        intl.formatMessage({ defaultMessage: '1 user' }),
        intl.formatMessage({ defaultMessage: '10M tokens / month' }),
        intl.formatMessage({ defaultMessage: '7-day retention' }),
        intl.formatMessage({ defaultMessage: 'Cost, tokens, models, CO2' }),
        intl.formatMessage({ defaultMessage: 'Self-serve proxy install' }),
      ],
    },
    {
      plan: 'starter',
      price: 29,
      tagline: intl.formatMessage({ defaultMessage: 'Optimize spend' }),
      features: [
        intl.formatMessage({ defaultMessage: '25 users' }),
        intl.formatMessage({ defaultMessage: '100M tokens / month' }),
        intl.formatMessage({ defaultMessage: '30-day retention' }),
        intl.formatMessage({ defaultMessage: 'Optimization & re-routing' }),
        intl.formatMessage({ defaultMessage: 'Alerts + CSV export' }),
      ],
    },
    {
      plan: 'business',
      price: 199,
      tagline: intl.formatMessage({ defaultMessage: 'Cover a team' }),
      features: [
        intl.formatMessage({ defaultMessage: 'Seat-based users' }),
        intl.formatMessage({ defaultMessage: '1B tokens / month' }),
        intl.formatMessage({ defaultMessage: '390-day retention' }),
        intl.formatMessage({ defaultMessage: 'Shadow AI inventory' }),
        intl.formatMessage({ defaultMessage: 'Team attribution + chargeback' }),
      ],
    },
    {
      plan: 'enterprise',
      price: null,
      tagline: intl.formatMessage({ defaultMessage: 'Govern the whole fleet' }),
      features: [
        intl.formatMessage({ defaultMessage: 'Unlimited' }),
        intl.formatMessage({ defaultMessage: 'Negotiated quota' }),
        intl.formatMessage({ defaultMessage: '395+ day retention' }),
        intl.formatMessage({ defaultMessage: 'DPO / compliance console' }),
        intl.formatMessage({ defaultMessage: 'Personal/professional RAG + kill switch' }),
        intl.formatMessage({ defaultMessage: 'One proxy behind the VPN' }),
      ],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* HEADER */}
      <div>
        <div className="flex items-center gap-3">
          <Zap className="h-7 w-7" style={{ color: 'var(--brutalist-accent)' }} />
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--brutalist-fg)' }}>
            {intl.formatMessage({ defaultMessage: 'Pricing' })}
          </h1>
        </div>
        <p className="text-xs tracking-widest mt-2" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({
            defaultMessage:
              'Free shows consumption. Paid unlocks optimization & governance. Quota lives on the account.',
          })}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {tiers.map((tier) => {
          const isCurrent = tier.plan === current;
          const isDowngrade = PLAN_ORDER.indexOf(tier.plan) < PLAN_ORDER.indexOf(current);
          return (
            <Card
              key={tier.plan}
              className="flex flex-col"
              style={{ borderColor: isCurrent ? 'var(--brutalist-accent)' : 'var(--brutalist-border)' }}
            >
              <div className="p-5 border-b-2" style={grid}>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold tracking-widest uppercase" style={{ color: 'var(--brutalist-fg)' }}>
                    {tier.plan}
                  </h2>
                  {isCurrent && (
                    <span className="px-2 py-0.5 text-9px font-bold tracking-widest border" style={accentBtn}>
                      {intl.formatMessage({ defaultMessage: 'CURRENT' })}
                    </span>
                  )}
                </div>
                <p className="text-9px tracking-widest mt-2" style={{ color: 'var(--brutalist-muted)' }}>
                  {tier.tagline.toUpperCase()}
                </p>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="mb-5">
                  <span className="text-3xl font-bold" style={{ color: 'var(--brutalist-fg)' }}>
                    {tier.price === null
                      ? intl.formatMessage({ defaultMessage: 'Custom' })
                      : intl.formatNumber(tier.price, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })}
                  </span>
                  {tier.price !== null && (
                    <span className="text-9px tracking-widest ml-1" style={{ color: 'var(--brutalist-muted)' }}>
                      {intl.formatMessage({ defaultMessage: '/ MO' })}
                    </span>
                  )}
                </div>

                <ul className="space-y-2 flex-1">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs" style={{ color: 'var(--brutalist-fg)' }}>
                      <Check className="h-3.5 w-3.5 mt-0.5 shrink-0" style={{ color: 'var(--brutalist-accent)' }} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  disabled={isCurrent || setPlan.isPending}
                  onClick={() => setPlan.mutate(tier.plan)}
                  className="mt-6 w-full py-3 text-xs font-bold tracking-widest border-2 disabled:opacity-60"
                  style={isCurrent ? ghostBtn : accentBtn}
                  title={intl.formatMessage({ defaultMessage: 'Plan: {plan}' }, { plan: tier.plan })}
                >
                  {isCurrent
                    ? intl.formatMessage({ defaultMessage: 'ACTIVE' })
                    : tier.plan === 'enterprise'
                      ? intl.formatMessage({ defaultMessage: 'CONTACT SALES ▸' })
                      : isDowngrade
                        ? intl.formatMessage({ defaultMessage: 'DOWNGRADE ▸' })
                        : intl.formatMessage({ defaultMessage: 'UPGRADE ▸' })}
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
