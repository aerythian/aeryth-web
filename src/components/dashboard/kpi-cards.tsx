import { Users, MessageSquare, Database, DollarSign, Leaf, AlertTriangle } from 'lucide-react';
import { useAnalyticsSummary } from '@/app/hooks/use-analytics';
import { useTeamFilter } from '@/components/dashboard/team-filter';
import { Metric, MetricSkeleton } from '@/ui-elements';
import { useIntl } from 'react-intl';

export function KpiCards() {
  const intl = useIntl();
  const { userIds } = useTeamFilter();
  const { data: summary, isLoading } = useAnalyticsSummary(userIds);

  if (isLoading || !summary) {
    return (
      <div className="grid grid-cols-2 xl:grid-cols-1 gap-px bg-[var(--brutalist-border)]">
        {[...Array(6)].map((_, idx) => (
          <MetricSkeleton key={idx} />
        ))}
      </div>
    );
  }

  const cards = [
    { label: intl.formatMessage({ defaultMessage: 'Active Users' }), value: summary.activeUsers, icon: Users },
    {
      label: intl.formatMessage({ defaultMessage: 'Total Events' }),
      value: intl.formatNumber(summary.eventCount),
      icon: MessageSquare,
    },
    { label: intl.formatMessage({ defaultMessage: 'Models Used' }), value: summary.byModel.length, icon: Database },
    {
      label: intl.formatMessage({ defaultMessage: 'Total Cost' }),
      value: intl.formatNumber(summary.totalCostUsd, { style: 'currency', currency: 'USD' }),
      icon: DollarSign,
    },
    {
      label: intl.formatMessage({ defaultMessage: 'CO2 Impact' }),
      value: intl.formatMessage(
        { defaultMessage: '{value} g' },
        { value: intl.formatNumber(summary.totalCo2g, { maximumFractionDigits: 1 }) },
      ),
      icon: Leaf,
    },
    {
      label: intl.formatMessage({ defaultMessage: 'Shadow Tools' }),
      value: summary.shadowToolCount,
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="grid grid-cols-2 xl:grid-cols-1 gap-px bg-[var(--brutalist-border)]">
      {cards.map((card, idx) => (
        <Metric key={idx} label={card.label} value={card.value} icon={card.icon} />
      ))}
    </div>
  );
}
