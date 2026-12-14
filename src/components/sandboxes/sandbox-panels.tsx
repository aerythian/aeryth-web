import type { FormEvent } from 'react';
import { useIntl } from 'react-intl';
import type { SandboxConfig } from '@/app/api/sandboxes';
import { Button, Card, colors, surfaces } from '@/ui-elements';

export function SandboxSettings({
  config,
  running,
  onSave,
}: {
  config: SandboxConfig;
  running: boolean;
  onSave: (value: SandboxConfig) => void;
}) {
  const intl = useIntl();
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSave({
      cpu: Number(form.get('cpu')),
      memory: Number(form.get('memory')),
      timeout: Number(form.get('timeout')),
      network: form.get('network') === 'offline' ? 'offline' : 'gateway',
    });
  }
  const controls = [
    {
      name: 'cpu',
      label: intl.formatMessage({ defaultMessage: 'CPU limit' }),
      value: config.cpu,
      options: [1, 2, 4, 8],
      unit: 'vCPU',
    },
    {
      name: 'memory',
      label: intl.formatMessage({ defaultMessage: 'Memory limit' }),
      value: config.memory,
      options: [1, 2, 4, 8, 16],
      unit: 'GiB',
    },
    {
      name: 'timeout',
      label: intl.formatMessage({ defaultMessage: 'Run timeout' }),
      value: config.timeout,
      options: [1, 5, 15, 30, 60, 120],
      unit: 'min',
    },
  ];
  return (
    <Card title={intl.formatMessage({ defaultMessage: 'Environment settings' })}>
      <form onSubmit={save} className="p-4">
        <fieldset disabled={running} className="m-0 grid min-w-0 gap-4 border-0 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {controls.map((control) => (
            <div className="space-y-2" key={control.name}>
              <label htmlFor={`sandbox-${control.name}`} className="block text-xs font-bold">
                {control.label}
              </label>
              <select
                id={`sandbox-${control.name}`}
                name={control.name}
                defaultValue={control.value}
                className="block w-full border-2 px-3 py-2 text-sm"
                style={surfaces.field}
              >
                {control.options.map((value) => (
                  <option value={value} key={value}>
                    {value} {control.unit}
                  </option>
                ))}
              </select>
            </div>
          ))}
          <div className="space-y-2">
            <label htmlFor="sandbox-network" className="block text-xs font-bold">
              {intl.formatMessage({ defaultMessage: 'Network access' })}
            </label>
            <select
              id="sandbox-network"
              name="network"
              defaultValue={config.network}
              className="block w-full border-2 px-3 py-2 text-sm"
              style={surfaces.field}
            >
              <option value="gateway">{intl.formatMessage({ defaultMessage: 'Gateway only' })}</option>
              <option value="offline">{intl.formatMessage({ defaultMessage: 'Network disabled' })}</option>
            </select>
          </div>
          <div className="sm:col-span-full">
            <Button type="submit">{intl.formatMessage({ defaultMessage: 'Save settings' })}</Button>
          </div>
        </fieldset>
        {running && (
          <p className="mb-0 mt-3 text-xs" style={{ color: colors.muted }}>
            {intl.formatMessage({ defaultMessage: 'Stop this sandbox to change its settings.' })}
          </p>
        )}
      </form>
    </Card>
  );
}
