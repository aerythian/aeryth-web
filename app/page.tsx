import { AppLayout } from "@/components/layout/app-layout";
import { KPICards } from "@/components/dashboard/kpi-cards";
import { UsageChart } from "@/components/dashboard/usage-chart";
import { ModelDistribution } from "@/components/dashboard/model-distribution";
import { TopUsersTable } from "@/components/dashboard/top-users-table";

export default function DashboardPage() {
  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tighter">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of AI usage across your organization
          </p>
        </div>

        <KPICards />

        <div className="grid gap-6 lg:grid-cols-2">
          <UsageChart />
          <ModelDistribution />
        </div>

        <TopUsersTable />
      </div>
    </AppLayout>
  );
}
