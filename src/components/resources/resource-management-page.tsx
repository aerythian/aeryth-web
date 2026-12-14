import { Boxes } from 'lucide-react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { useCurrentUser } from '@/app/auth/use-current-user';
import { DeviceInventory } from '@/components/devices/devices-page';
import { ApiKeyManagement } from '@/components/keys/keys-page';
import { Button, colors } from '@/ui-elements';

export function ResourceManagementPage() {
  const intl = useIntl();
  const { isPrivileged } = useCurrentUser();
  const [params, setParams] = useSearchParams();
  const deviceView = params.get('view') === 'devices';

  if (deviceView && !isPrivileged) return <Navigate to="/resources" replace />;

  return (
    <div className="mx-auto w-full max-w-[1536px] space-y-5">
      <header>
        <div className="flex items-center gap-3">
          <Boxes className="h-7 w-7 shrink-0" style={{ color: colors.accent }} aria-hidden="true" />
          <h1 className="m-0 border-0 p-0 text-3xl font-bold tracking-tight">
            {intl.formatMessage({ defaultMessage: 'Resource Management' })}
          </h1>
        </div>
        <p className="mt-2 text-sm" style={{ color: colors.muted }}>
          {isPrivileged
            ? intl.formatMessage({
                defaultMessage: 'Manage API credentials, device identities, and usage attribution.',
              })
            : intl.formatMessage({ defaultMessage: 'Manage the API keys linked to your account.' })}
        </p>
      </header>

      {isPrivileged && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={intl.formatMessage({ defaultMessage: 'Resource views' })}
        >
          <Button
            type="button"
            size="sm"
            aria-pressed={!deviceView}
            variant={deviceView ? 'ghost' : 'accent'}
            onClick={() => setParams({})}
          >
            {intl.formatMessage({ defaultMessage: 'API Keys' })}
          </Button>
          <Button
            type="button"
            size="sm"
            aria-pressed={deviceView}
            variant={deviceView ? 'accent' : 'ghost'}
            onClick={() => setParams({ view: 'devices' })}
          >
            {intl.formatMessage({ defaultMessage: 'Devices' })}
          </Button>
        </div>
      )}

      {deviceView ? <DeviceInventory /> : <ApiKeyManagement />}
    </div>
  );
}
