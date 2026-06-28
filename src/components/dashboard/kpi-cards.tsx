import { Users, MessageSquare, Database, DollarSign, Leaf, AlertTriangle } from "lucide-react";
import { useAnalyticsSummary } from "@/app/hooks/use-analytics";
import { useTeamFilter } from "@/components/dashboard/team-filter";
import { Metric, MetricSkeleton } from "@/ui-elements";

export function KpiCards() {
  const { userIds } = useTeamFilter();
  const { data: summary, isLoading } = useAnalyticsSummary(userIds);

  if (isLoading || !summary) {
    return (
      <div className="space-y-4">
        {[...Array(6)].map((_, idx) => (
          <MetricSkeleton key={idx} />
        ))}
      </div>
    );
  }

  const cards = [
    { label: "Active Users", value: summary.activeUsers, icon: Users },
    { label: "Total Events", value: summary.eventCount.toLocaleString(), icon: MessageSquare },
    { label: "Models Used", value: summary.byModel.length, icon: Database },
    { label: "Total Cost", value: `$${summary.totalCostUsd.toFixed(2)}`, icon: DollarSign },
    { label: "CO2 Impact", value: `${summary.totalCo2g.toFixed(1)}g`, icon: Leaf },
    { label: "Shadow Tools", value: summary.shadowToolCount, icon: AlertTriangle },
  ];

  return (
    <div className="space-y-4">
      {cards.map((card, idx) => (
        <Metric key={idx} label={card.label} value={card.value} icon={card.icon} />
      ))}
    </div>
  );
}
