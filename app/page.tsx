import { AppLayout } from "@/components/layout/app-layout";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { UsageChart } from "@/components/dashboard/usage-chart";
import { ModelDistribution } from "@/components/dashboard/model-distribution";
import { TopUsersTable } from "@/components/dashboard/top-users-table";
import { TeamFilterProvider, TeamFilterBar } from "@/components/dashboard/team-filter";
import { AeryLogo } from "@/components/common/aery-logo";

export default function DashboardPage() {
  return (
    <AppLayout>
      <TeamFilterProvider>
        <main className="overflow-x-hidden w-full max-w-full">
          {/* HERO */}
          <div className="w-full py-20 md:py-28 px-6">
            <div className="max-w-4xl mx-auto">
              <h1
                className="text-5xl md:text-6xl font-bold tracking-tight mb-3 flex items-center gap-4"
                style={{ color: "var(--brutalist-fg)" }}
              >
                <AeryLogo size={72} />
                Aery
              </h1>
              <p
                className="text-lg md:text-xl font-light tracking-wide mb-8"
                style={{ color: "var(--brutalist-muted)" }}
              >
                Monitor and analyze AI usage across your organization
              </p>
              <TeamFilterBar />
            </div>
          </div>

          {/* TWO-COLUMN MAIN DASHBOARD */}
          <div className="px-6 pb-24">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 auto-rows-max">
                {/* LEFT COLUMN - KPIs (Pinned) */}
                <div className="lg:col-span-1 h-fit sticky top-32">
                  <div
                    className="border p-6"
                    style={{
                      backgroundColor: "var(--brutalist-bg)",
                      borderColor: "var(--brutalist-border)",
                    }}
                  >
                    <h2 className="text-sm font-bold tracking-widest mb-6" style={{ color: "var(--brutalist-muted)" }}>
                      KEY METRICS
                    </h2>
                    <KpiCards />
                  </div>
                </div>

                {/* RIGHT COLUMN - Charts (Scrolling) */}
                <div className="lg:col-span-2 space-y-8">
                  <UsageChart />
                  <ModelDistribution />
                </div>
              </div>
            </div>
          </div>

          {/* TOP USERS SECTION */}
          <div className="px-6 pb-24">
            <div className="max-w-7xl mx-auto">
              <h2 className="text-3xl font-bold tracking-tight mb-12" style={{ color: "var(--brutalist-fg)" }}>
                Active Users
              </h2>
              <TopUsersTable />
            </div>
          </div>
        </main>
      </TeamFilterProvider>
    </AppLayout>
  );
}
