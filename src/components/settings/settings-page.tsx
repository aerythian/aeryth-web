import { Network, Settings2, ShieldCheck, SlidersHorizontal, Terminal } from 'lucide-react';
import { useIntl } from 'react-intl';
import { useNavigate } from 'react-router-dom';
import { Button, Card, colors, surfaces } from '@/ui-elements';
import { useTheme, type ThemeMode } from '@/app/theme/theme-provider';
import { useLocale, type AppLocale } from '@/app/i18n/locale-context';
import {
  dashboardPeriods,
  updateDashboardPreferences,
  useDashboardPreferences,
} from '@/app/preferences/dashboard-preferences';
import { grid } from '@/ui-elements/brutalist';
import { ProcessingPolicyPanel } from './processing-policy-panel';
import { CatalogPolicyPanel } from './catalog-policy-panel';

export function SettingsPage() {
  const intl = useIntl();
  const navigate = useNavigate();

  return (
    <div className="mx-auto w-full max-w-[1536px] space-y-5">
      <header>
        <div className="flex items-center gap-3">
          <Settings2 className="h-7 w-7" style={{ color: 'var(--brutalist-accent)' }} />
          <h1 className="m-0 border-0 p-0 text-3xl font-bold tracking-tight" style={{ color: colors.fg }}>
            {intl.formatMessage({ defaultMessage: 'Settings' })}
          </h1>
        </div>
        <p className="mt-2 text-xs tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({
            defaultMessage: 'Controls for data collection, compliance and AI governance.',
          })}
        </p>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 p-4" style={grid}>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
              <h2 className="m-0 border-0 p-0 text-sm font-bold tracking-widest">
                {intl.formatMessage({ defaultMessage: 'Data processing policy' })}
              </h2>
            </div>
          </div>
          <ProcessingPolicyPanel />
        </Card>

        <div className="min-w-0 space-y-4">
          <PreferencesPanel />
          <Card title={intl.formatMessage({ defaultMessage: 'CLI onboarding' })}>
            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <p className="m-0 text-sm" style={{ color: colors.muted }}>
                {intl.formatMessage({
                  defaultMessage: 'Replay the first-run workspace and CLI setup with sample credentials.',
                })}
              </p>
              <Button type="button" variant="ghost" onClick={() => navigate('/onboarding?replay=1')}>
                <Terminal className="h-4 w-4" aria-hidden="true" />
                {intl.formatMessage({ defaultMessage: 'Replay CLI onboarding' })}
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 p-4" style={grid}>
          <div className="flex items-center gap-2">
            <Network className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
            <h2 className="m-0 border-0 p-0 text-sm font-bold tracking-widest">
              {intl.formatMessage({ defaultMessage: 'AI governance catalog' })}
            </h2>
          </div>
          <span className="text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
            {intl.formatMessage({ defaultMessage: 'Shared platform scope' })}
          </span>
        </div>
        <CatalogPolicyPanel />
      </Card>
    </div>
  );
}

function PreferencesPanel() {
  const intl = useIntl();
  const theme = useTheme();
  const language = useLocale();
  const dashboard = useDashboardPreferences();
  const themes: { value: ThemeMode; label: string }[] = [
    { value: 'system', label: intl.formatMessage({ defaultMessage: 'System' }) },
    { value: 'light', label: intl.formatMessage({ defaultMessage: 'Light' }) },
    { value: 'dark', label: intl.formatMessage({ defaultMessage: 'Dark' }) },
  ];
  const locales: { value: AppLocale; label: string }[] = [
    { value: 'en', label: intl.formatMessage({ defaultMessage: 'English' }) },
    { value: 'fr', label: intl.formatMessage({ defaultMessage: 'French' }) },
  ];
  const selectClass = 'w-full border-2 px-3 py-2 text-xs';

  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          {intl.formatMessage({ defaultMessage: 'Display preferences' })}
        </span>
      }
    >
      <div className="grid gap-4 p-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="settings-theme" className="block text-xs font-bold">
            {intl.formatMessage({ defaultMessage: 'Theme' })}
          </label>
          <select
            id="settings-theme"
            value={theme.mode}
            onChange={(event) => theme.setMode(event.target.value as ThemeMode)}
            className={selectClass}
            style={surfaces.field}
          >
            {themes.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="settings-language" className="block text-xs font-bold">
            {intl.formatMessage({ defaultMessage: 'Language' })}
          </label>
          <select
            id="settings-language"
            value={language.locale}
            onChange={(event) => language.setLocale(event.target.value as AppLocale)}
            className={selectClass}
            style={surfaces.field}
          >
            {locales.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="settings-period" className="block text-xs font-bold">
            {intl.formatMessage({ defaultMessage: 'Dashboard usage period' })}
          </label>
          <select
            id="settings-period"
            value={dashboard.days}
            onChange={(event) => {
              const days = dashboardPeriods.find((period) => period === Number(event.target.value));
              if (days) updateDashboardPreferences({ days });
            }}
            className={selectClass}
            style={surfaces.field}
          >
            {dashboardPeriods.map((days) => (
              <option key={days} value={days}>
                {intl.formatMessage({ defaultMessage: 'Last {days, number} days' }, { days })}
              </option>
            ))}
          </select>
        </div>
        <label className="flex cursor-pointer items-center gap-3 self-end border-2 px-3 py-2" style={surfaces.field}>
          <input
            type="checkbox"
            checked={dashboard.showAlerts}
            onChange={(event) => updateDashboardPreferences({ showAlerts: event.target.checked })}
            className="h-4 w-4 shrink-0 accent-[var(--brutalist-accent)]"
          />
          <span className="text-xs font-bold">{intl.formatMessage({ defaultMessage: 'Show alert ticker' })}</span>
        </label>
        <p className="m-0 text-xs sm:col-span-2" style={{ color: colors.muted }}>
          {intl.formatMessage({ defaultMessage: 'Preferences apply to this browser.' })}
        </p>
      </div>
    </Card>
  );
}
