import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useAnalyticsSummary } from "@/app/hooks/use-analytics";
import { useTeamFilter } from "@/components/dashboard/team-filter";

const COLORS = [
  "#9b7fc9",
  "#b8a5d1",
  "#d4c5e0",
  "#a890d0",
  "#7f6ab5",
];

export function ModelDistribution() {
  const { userIds } = useTeamFilter();
  const { data: summary, isLoading } = useAnalyticsSummary(userIds);

  if (isLoading || !summary) {
    return (
      <div
        className="border overflow-hidden animate-pulse"
        style={{
          backgroundColor: "var(--brutalist-bg)",
          borderColor: "var(--brutalist-border)",
          height: "450px",
        }}
      >
        <div
          className="p-6 border-b"
          style={{
            backgroundColor: "var(--brutalist-grid)",
            borderColor: "var(--brutalist-border)",
          }}
        >
          <div className="h-6 w-48 bg-gray-300 rounded" />
        </div>
      </div>
    );
  }

  const totalCount = summary.byModel.reduce((sum, m) => sum + m.count, 0);
  const data = summary.byModel.map((model, index) => ({
    name: model.model,
    value: model.count,
    color: COLORS[index % COLORS.length],
    percentage: (totalCount > 0 ? (model.count / totalCount) * 100 : 0).toFixed(1),
    costUsd: model.costUsd
  }));

  return (
    <div
      className="border overflow-hidden transition-all duration-500 hover:shadow-lg"
      style={{
        backgroundColor: "var(--brutalist-bg)",
        borderColor: "var(--brutalist-border)",
      }}
    >
      <div
        className="p-6 border-b"
        style={{
          backgroundColor: "var(--brutalist-grid)",
          borderColor: "var(--brutalist-border)",
        }}
      >
        <h3
          className="text-lg font-bold tracking-tight"
          style={{ color: "var(--brutalist-fg)" }}
        >
          Model Distribution
        </h3>
        <p
          className="text-xs tracking-widest mt-1"
          style={{ color: "var(--brutalist-muted)" }}
        >
          Requests by AI model
        </p>
      </div>

      <div className="p-6">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              label={(entry) => `${entry.name ?? ''}`}
              labelLine={false}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  stroke="var(--brutalist-bg)"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div
                      className="border p-3 text-xs"
                      style={{
                        backgroundColor: "var(--brutalist-grid)",
                        borderColor: "var(--brutalist-accent)",
                      }}
                    >
                      <div style={{ color: "var(--brutalist-fg)" }} className="font-semibold">
                        {payload[0].name}
                      </div>
                      <div style={{ color: "var(--brutalist-accent)" }} className="font-mono mt-1">
                        {payload[0].value?.toLocaleString()} requests
                      </div>
                      <div style={{ color: "var(--brutalist-muted)" }} className="text-9px mt-1">
                        {payload[0].payload.percentage}% of total
                      </div>
                      <div style={{ color: "var(--brutalist-muted)" }} className="text-9px mt-1">
                        ${payload[0].payload.costUsd?.toFixed(2)} cost
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
