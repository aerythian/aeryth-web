import { AlertTriangle, Database, DollarSign, Leaf, MessageSquare, Users } from 'lucide-react';
import { Metric, MetricSkeleton } from '@/design-system';
import { useAnalyticsSummary } from '../hooks/use-dashboard';

export function KpiCards() {
  const { data: summary, isLoading } = useAnalyticsSummary();

  if (isLoading || !summary) {
    return (
      <div className="space-y-4">
        {[...Array(6)].map((_, i) => (
          <MetricSkeleton key={i} />
        ))}
      </div>
    );
  }

  const cards = [
    { label: 'Active Users', value: summary.activeUsers, icon: Users },
    { label: 'Total Events', value: summary.eventCount.toLocaleString(), icon: MessageSquare },
    { label: 'Models Used', value: summary.byModel.length, icon: Database },
    { label: 'Total Cost', value: `$${summary.totalCostUsd.toFixed(2)}`, icon: DollarSign },
    { label: 'CO2 Impact', value: `${summary.totalCo2g.toFixed(1)}g`, icon: Leaf },
    { label: 'Shadow Tools', value: summary.shadowToolCount, icon: AlertTriangle },
  ];

  return (
    <div className="space-y-4">
      {cards.map((card) => (
        <Metric key={card.label} label={card.label} value={card.value} icon={card.icon} />
      ))}
    </div>
  );
}
