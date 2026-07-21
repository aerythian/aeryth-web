import { Link } from 'react-router-dom';
import { Building2, FolderKanban, KeyRound, ChevronRight } from 'lucide-react';
import { card, grid } from '@/ui-elements/brutalist';
import { useIntl } from 'react-intl';

/**
 * In-context definition of the resource hierarchy (PRD §3ter), so the vocabulary
 * (Organization / Workspace / Ingestion key) is never ambiguous on screen.
 * `highlight` emphasizes the level the current page is about.
 */
type Level = 'organization' | 'workspace' | 'key';

/** Where each level navigates when clicked. */
const HREF: Record<Level, string> = {
  organization: '/app/organization',
  workspace: '/app/workspaces',
  key: '/app/keys',
};

export function HierarchyBanner({ highlight }: { highlight?: Level }) {
  const intl = useIntl();
  const levels: { id: Level; icon: typeof Building2; title: string; def: string }[] = [
    {
      id: 'organization',
      icon: Building2,
      title: intl.formatMessage({ defaultMessage: 'ORGANIZATION' }),
      def: intl.formatMessage({ defaultMessage: 'Your billing account. Plan, quota & members live here.' }),
    },
    {
      id: 'workspace',
      icon: FolderKanban,
      title: intl.formatMessage({ defaultMessage: 'WORKSPACES' }),
      def: intl.formatMessage({ defaultMessage: 'A team — Finance, HR, Engineering… Holds members.' }),
    },
    {
      id: 'key',
      icon: KeyRound,
      title: intl.formatMessage({ defaultMessage: 'MEMBERS - INGESTION KEYS' }),
      def: intl.formatMessage({ defaultMessage: 'Create machine member associations. Route & attribute traffic.' }),
    },
  ];
  return (
    <div className="border-2" style={card}>
      <div
        className="px-4 py-2 border-b-2 text-9px font-bold tracking-widest"
        style={{ ...grid, color: 'var(--brutalist-muted)' }}
      >
        {intl.formatMessage({ defaultMessage: 'HOW IT FITS TOGETHER' })}
      </div>
      <div className="flex flex-col sm:flex-row">
        {levels.map((lvl, i) => {
          const Icon = lvl.icon;
          const active = highlight === lvl.id;
          return (
            <div key={lvl.id} className="flex items-stretch flex-1">
              <Link
                to={HREF[lvl.id]}
                title={intl.formatMessage({ defaultMessage: 'Go to {destination}' }, { destination: lvl.title })}
                className="flex-1 p-4 transition-shadow hover:shadow-[inset_0_0_0_2px_var(--brutalist-accent)]"
                style={{
                  backgroundColor: active ? 'var(--brutalist-accent)' : 'var(--brutalist-bg)',
                  color: active ? 'var(--brutalist-bg)' : 'var(--brutalist-fg)',
                  borderBottom: 'none',
                }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon
                    className="h-4 w-4"
                    style={{ color: active ? 'var(--brutalist-bg)' : 'var(--brutalist-accent)' }}
                  />
                  <span className="text-xs font-bold tracking-widest">{lvl.title}</span>
                </div>
                <p
                  className="text-9px tracking-wide leading-relaxed"
                  style={{ color: active ? 'var(--brutalist-bg)' : 'var(--brutalist-muted)' }}
                >
                  {lvl.def}
                </p>
              </Link>
              {i < levels.length - 1 && (
                <div
                  className="flex items-center justify-center px-1 border-x"
                  style={{ borderColor: 'var(--brutalist-border)', backgroundColor: 'var(--brutalist-grid)' }}
                >
                  <ChevronRight className="h-4 w-4" style={{ color: 'var(--brutalist-accent)' }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
