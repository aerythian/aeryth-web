import { Network, Settings2, ShieldCheck } from 'lucide-react';
import { useIntl } from 'react-intl';
import { Card } from '@/ui-elements';
import { grid } from '@/ui-elements/brutalist';
import { ProcessingPolicyPanel } from './processing-policy-panel';
import { CatalogPolicyPanel } from './catalog-policy-panel';

export function SettingsPage() {
  const intl = useIntl();

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header>
        <div className="flex items-center gap-3">
          <Settings2 className="h-7 w-7" style={{ color: 'var(--brutalist-accent)' }} />
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--brutalist-fg)' }}>
            {intl.formatMessage({ defaultMessage: 'Settings' })}
          </h1>
        </div>
        <p className="mt-2 text-xs tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({
            defaultMessage: 'Organization-level controls for data collection, compliance and AI governance.',
          })}
        </p>
      </header>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 p-5" style={grid}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
            <h2 className="m-0 border-0 p-0 text-sm font-bold tracking-widest">
              {intl.formatMessage({ defaultMessage: 'Data processing policy' })}
            </h2>
          </div>
          <span className="text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
            {intl.formatMessage({ defaultMessage: 'Organization scope' })}
          </span>
        </div>
        <ProcessingPolicyPanel />
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 p-5" style={grid}>
          <div className="flex items-center gap-2">
            <Network className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
            <h2 className="m-0 border-0 p-0 text-sm font-bold tracking-widest">
              {intl.formatMessage({ defaultMessage: 'AI governance policy' })}
            </h2>
          </div>
          <span className="text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
            {intl.formatMessage({ defaultMessage: 'Organization scope' })}
          </span>
        </div>
        <CatalogPolicyPanel />
      </Card>
    </div>
  );
}
