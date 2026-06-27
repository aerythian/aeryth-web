import { Logo, colors } from '@/design-system';
import { useCurrentUser } from '@/features/auth/hooks/use-auth';
import { KpiCards } from '../components/kpi-cards';
import { UsageChart } from '../components/usage-chart';

export function DashboardPage() {
  const { isUser, user } = useCurrentUser();
  const firstName = user?.firstName?.trim();

  return (
    <main className="overflow-x-hidden w-full max-w-full">
      {/* HERO */}
      <div className="w-full py-16 md:py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-3 flex items-center gap-4" style={{ color: colors.fg }}>
            <Logo size={72} />
            Aeryth
          </h1>
          <p className="text-lg md:text-xl font-light tracking-wide" style={{ color: colors.muted }}>
            {isUser
              ? `Your personal AI usage, spend and exposure${firstName ? ` — ${firstName}` : ''}`
              : 'Monitor and analyze AI usage across your organization'}
          </p>
        </div>
      </div>

      {/* KPIs + CHART */}
      <div className="px-6 pb-24">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 auto-rows-max">
            <div className="lg:col-span-1 h-fit lg:sticky lg:top-8">
              <div className="border p-6" style={{ backgroundColor: colors.bg, borderColor: colors.border }}>
                <h2 className="text-sm font-bold tracking-widest mb-6" style={{ color: colors.muted }}>
                  {isUser ? 'MY METRICS' : 'KEY METRICS'}
                </h2>
                <KpiCards />
              </div>
            </div>
            <div className="lg:col-span-2 space-y-8">
              <UsageChart />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
