import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowRight, KeyRound, Plus, Route, ShieldCheck } from 'lucide-react';
import { useIntl } from 'react-intl';
import { API_BASE_URL } from '@/app/api/endpoints';
import type { Connector, GatewayRoute, GatewayTarget } from '@/app/api/gateway';
import { useGateway } from '@/app/hooks/use-gateway';
import { Badge, Button, Card, colors, Input, surfaces } from '@/ui-elements';
import { DANGER } from '@/ui-elements/brutalist';
import { GatewayActivity } from './gateway-activity';

const fieldClass = 'block w-full min-w-0 border-2 px-3 py-2 text-sm';
const endpoint = new URL('/v1', API_BASE_URL).href;

export function GatewayPage() {
  const intl = useIntl();
  const [days, setDays] = useState(7);
  const [editing, setEditing] = useState<GatewayRoute | null>(null);
  const [minted, setMinted] = useState('');
  const [formError, setFormError] = useState('');
  const gateway = useGateway(days);
  const config = gateway.configuration.data;
  const mutations = [gateway.saveRoute, gateway.removeRoute, gateway.createKey, gateway.revokeKey, gateway.completion];
  const error = formError || mutations.find((mutation) => mutation.error)?.error?.message;
  const labels = new Map(config?.connectors.map((connector) => [connector.id, connector.label]));

  async function test(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    const fields = new FormData(event.currentTarget);
    const file = fields.get('image');
    if (file instanceof File && file.size > 6_000_000) {
      setFormError(intl.formatMessage({ defaultMessage: 'Choose an image under 6 MB.' }));
      return;
    }
    let image: string | undefined;
    if (file instanceof File && file.size) {
      try {
        image = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      } catch {
        setFormError(intl.formatMessage({ defaultMessage: 'Could not read the image.' }));
        return;
      }
    }
    gateway.completion.mutate({
      alias: String(fields.get('test-route')),
      prompt: String(fields.get('prompt')).trim(),
      maxTokens: Number(fields.get('max-tokens')) || undefined,
      euOnly: fields.has('test-eu'),
      privateOnly: fields.has('test-private'),
      image,
    });
  }

  return (
    <div className="mx-auto w-full max-w-[1536px] space-y-5">
      <header>
        <h1 className="m-0 flex items-center gap-3 border-0 p-0 text-3xl font-bold tracking-tight">
          <Route className="size-7 shrink-0" style={{ color: colors.accent }} aria-hidden="true" />
          {intl.formatMessage({ defaultMessage: 'API Gateway' })}
        </h1>
        <p className="mt-2 text-sm normal-case" style={{ color: colors.muted }}>
          {intl.formatMessage({ defaultMessage: 'Route model requests through one endpoint and enforce data policy before sending them.' })}
        </p>
      </header>

      <Card>
        <div className="grid items-center gap-3 p-4 md:grid-cols-[minmax(0,1.1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)]">
          <div className="min-w-0 border p-3" style={surfaces.panel}>
            <p className="m-0 text-xs font-bold">{intl.formatMessage({ defaultMessage: 'Gateway endpoint' })}</p>
            <code className="mt-2 block break-all text-xs">{endpoint}</code>
          </div>
          <GatewayArrow />
          <div className="min-w-0 border p-3" style={surfaces.panel}>
            <p className="m-0 flex items-center gap-2 text-xs font-bold">
              <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
              {intl.formatMessage({ defaultMessage: 'Policy check' })}
            </p>
            <p className="m-0 mt-2 text-xs" style={{ color: colors.muted }}>
              {intl.formatMessage({ defaultMessage: 'Sensitivity · Residency · Availability' })}
            </p>
          </div>
          <GatewayArrow />
          <div className="min-w-0 border p-3" style={surfaces.panel}>
            <p className="m-0 text-xs font-bold">{intl.formatMessage({ defaultMessage: 'Model destination' })}</p>
            <p className="m-0 mt-2 text-xs" style={{ color: colors.muted }}>
              {intl.formatMessage({ defaultMessage: 'Primary, fallback, or block' })}
            </p>
          </div>
        </div>
      </Card>

      {error && <p role="alert" className="break-words text-sm normal-case" style={{ color: DANGER }}>{error}</p>}
      {gateway.configuration.isPending && <p role="status">{intl.formatMessage({ defaultMessage: 'Loading…' })}</p>}
      {gateway.configuration.isError && (
        <Button type="button" onClick={() => void gateway.configuration.refetch()}>
          {intl.formatMessage({ defaultMessage: 'Try again' })}
        </Button>
      )}

      {config && (
        <>
          <Card title={intl.formatMessage({ defaultMessage: 'Inference connectors' })}>
            <ul className="m-0 grid list-none gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
              {config.connectors.map((connector) => (
                <li key={connector.id} className="min-w-0 space-y-2 border p-3" style={surfaces.panel}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-sm">{connector.label}</strong>
                    <Badge accent={connector.ready}>{connector.ready
                      ? intl.formatMessage({ defaultMessage: 'Configured' })
                      : intl.formatMessage({ defaultMessage: 'Key required' })}</Badge>
                  </div>
                  <span className="block text-xs" style={{ color: colors.muted }}>
                    {connector.region === 'eu'
                      ? intl.formatMessage({ defaultMessage: 'EU region' })
                      : intl.formatMessage({ defaultMessage: 'Global region' })}
                    {' · '}{connector.private
                      ? intl.formatMessage({ defaultMessage: 'Private' })
                      : intl.formatMessage({ defaultMessage: 'Hosted' })}
                  </span>
                  {!connector.ready && <code className="block break-all text-xs">{connector.keyEnv}</code>}
                </li>
              ))}
            </ul>
          </Card>

          <div className="grid items-start gap-4 xl:grid-cols-2">
            <Card title={intl.formatMessage({ defaultMessage: 'Routing policy' })}>
              <div className="space-y-4 p-4">
                <ul className="m-0 list-none divide-y p-0">
                  {config.routes.map((route) => (
                    <li key={route.alias} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <div className="min-w-0">
                        <code className="break-all font-bold">{route.alias}</code>
                        <p className="mt-0.5 break-words text-xs normal-case" style={{ color: colors.muted }}>
                          {route.targets.map(({ connector, model }) => `${labels.get(connector) ?? connector} / ${model}`).join(' → ')}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {route.euOnly && <Badge>{intl.formatMessage({ defaultMessage: 'EU region' })}</Badge>}
                        {route.privateOnly && <Badge>{intl.formatMessage({ defaultMessage: 'Private' })}</Badge>}
                        <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(route)}>
                          {intl.formatMessage({ defaultMessage: 'Edit' })}
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
                <GatewayRouteForm
                  key={editing?.alias ?? 'new'}
                  route={editing}
                  connectors={config.connectors}
                  pending={gateway.saveRoute.isPending || gateway.removeRoute.isPending}
                  onSave={(route) => gateway.saveRoute.mutate(route, { onSuccess: () => setEditing(null) })}
                  onRemove={(alias) => gateway.removeRoute.mutate(alias, { onSuccess: () => setEditing(null) })}
                  onCancel={() => setEditing(null)}
                />
              </div>
            </Card>

            <Card title={intl.formatMessage({ defaultMessage: 'Send a live request' })}>
              <div className="space-y-4 p-4">
                {config.routes.length ? (
                  <form className="space-y-3" onSubmit={(event) => void test(event)}>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-bold">{intl.formatMessage({ defaultMessage: 'Model alias' })}</span>
                      <select name="test-route" aria-label={intl.formatMessage({ defaultMessage: 'Model alias' })} className={fieldClass} style={surfaces.field}>
                        {config.routes.map(({ alias }) => <option value={alias} key={alias}>{alias}</option>)}
                      </select>
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-bold">{intl.formatMessage({ defaultMessage: 'Prompt' })}</span>
                      <textarea name="prompt" rows={3} required className={fieldClass} style={surfaces.field} maxLength={8000} />
                    </label>
                    <div className="grid gap-2 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                      <label className="block min-w-0 space-y-1.5">
                        <span className="text-xs font-bold">{intl.formatMessage({ defaultMessage: 'Image (optional)' })}</span>
                        <input name="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className={fieldClass} style={surfaces.field} />
                      </label>
                      <Input id="gateway-max-tokens" name="max-tokens" type="number" min={1} max={4096} defaultValue={128}
                        label={intl.formatMessage({ defaultMessage: 'Maximum output tokens' })} />
                    </div>
                    <div className="flex flex-wrap gap-4">
                      <PolicyCheckbox name="test-eu" label={intl.formatMessage({ defaultMessage: 'Require EU residency' })} />
                      <PolicyCheckbox name="test-private" label={intl.formatMessage({ defaultMessage: 'Require private inference' })} />
                    </div>
                    <Button type="submit" disabled={gateway.completion.isPending}>
                      {gateway.completion.isPending
                        ? intl.formatMessage({ defaultMessage: 'Sending request…' })
                        : intl.formatMessage({ defaultMessage: 'Send request' })}
                    </Button>
                  </form>
                ) : <p className="text-sm normal-case">{intl.formatMessage({ defaultMessage: 'Save a model route to send a request.' })}</p>}
                {gateway.completion.data && (
                  <div role="status" className="space-y-2 border p-3" style={surfaces.panel}>
                    <p className="break-all text-xs font-bold">
                      {[
                        labels.get(gateway.completion.data.connector ?? '') ?? gateway.completion.data.connector,
                        gateway.completion.data.model,
                        gateway.completion.data.tokens !== undefined ? intl.formatMessage(
                          { defaultMessage: '{count, number} tokens' }, { count: gateway.completion.data.tokens },
                        ) : null,
                      ].filter(Boolean).join(' · ')}
                    </p>
                    <p className="whitespace-pre-wrap break-words text-sm normal-case">{gateway.completion.data.text}</p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          <Card title={<span className="flex items-center gap-2"><KeyRound className="size-4" aria-hidden="true" />{intl.formatMessage({ defaultMessage: 'Gateway access keys' })}</span>}>
            <div className="space-y-3 p-4">
              <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
                event.preventDefault();
                const form = event.currentTarget;
                gateway.createKey.mutate(String(new FormData(form).get('key-label')).trim(), {
                  onSuccess: ({ secret }) => { setMinted(secret); form.reset(); gateway.createKey.reset(); },
                });
              }}>
                <Input id="gateway-key-label" name="key-label" className="min-w-0" maxLength={80} required label={intl.formatMessage({ defaultMessage: 'Key label' })} />
                <Button type="submit" disabled={gateway.createKey.isPending}>{intl.formatMessage({ defaultMessage: 'Create gateway key' })}</Button>
              </form>
              {minted && <div className="flex flex-wrap items-center justify-between gap-2 border p-3" style={surfaces.panel}>
                <div className="min-w-0">
                  <p className="text-xs font-bold">{intl.formatMessage({ defaultMessage: 'Copy your key now. It is shown once.' })}</p>
                  <code className="mt-1 block break-all text-xs">{minted}</code>
                </div>
                <div className="flex gap-2">
                  <Button type="button" size="sm" variant="ghost" onClick={() => void navigator.clipboard.writeText(minted)}>{intl.formatMessage({ defaultMessage: 'COPY' })}</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setMinted('')}>{intl.formatMessage({ defaultMessage: 'Dismiss' })}</Button>
                </div>
              </div>}
              {config.keys.filter(({ revokedAt }) => !revokedAt).map((key) => (
                <div key={key.id} className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                  <span className="break-words text-xs normal-case">{key.label} · <code>{key.prefix}…</code></span>
                  <Button type="button" size="sm" variant="ghost" disabled={gateway.revokeKey.isPending} onClick={() => gateway.revokeKey.mutate(key.id)}>
                    {intl.formatMessage({ defaultMessage: 'Revoke' })}
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      <GatewayActivity report={gateway.activity.data} connectors={labels} days={days} onDays={setDays} />
    </div>
  );
}

function GatewayArrow() {
  return <>
    <ArrowRight className="hidden size-4 md:block" style={{ color: colors.accent }} aria-hidden="true" />
    <ArrowDown className="mx-auto size-4 md:hidden" style={{ color: colors.accent }} aria-hidden="true" />
  </>;
}

function PolicyCheckbox({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return <label className="flex items-center gap-1.5 text-xs">
    <input type="checkbox" name={name} defaultChecked={defaultChecked} />{label}
  </label>;
}

function GatewayRouteForm({ route, connectors, pending, onSave, onCancel, onRemove }: {
  route: GatewayRoute | null;
  connectors: Connector[];
  pending: boolean;
  onSave: (route: GatewayRoute) => void;
  onCancel: () => void;
  onRemove: (alias: string) => void;
}) {
  const intl = useIntl();
  const [fallback, setFallback] = useState(Boolean(route?.targets[1]));
  const first = connectors.find(({ ready }) => ready)?.id ?? connectors[0]?.id;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const target = (role: string): GatewayTarget => ({
      connector: String(fields.get(`${role}-connector`)),
      model: String(fields.get(`${role}-model`)).trim(),
    });
    onSave({
      alias: String(fields.get('route-alias')).trim(),
      targets: fallback ? [target('primary'), target('fallback')] : [target('primary')],
      euOnly: fields.has('route-eu'),
      privateOnly: fields.has('route-private'),
    });
  }

  function destination(role: 'primary' | 'fallback', previous?: GatewayTarget) {
    const label = role === 'primary'
      ? intl.formatMessage({ defaultMessage: 'Primary connector' })
      : intl.formatMessage({ defaultMessage: 'Fallback connector' });
    return <div className="grid min-w-0 gap-2 sm:grid-cols-2">
      <label className="min-w-0 space-y-1.5">
        <span className="text-xs font-bold">{label}</span>
        <select name={`${role}-connector`} aria-label={label} defaultValue={previous?.connector ?? first} className={fieldClass} style={surfaces.field}>
          {connectors.map((connector) => <option key={connector.id} value={connector.id}>{connector.label}</option>)}
        </select>
      </label>
      <Input
        id={`gateway-${role}-model`}
        name={`${role}-model`}
        label={role === 'primary' ? intl.formatMessage({ defaultMessage: 'Primary model' }) : intl.formatMessage({ defaultMessage: 'Fallback model' })}
        defaultValue={previous?.model}
        maxLength={180}
        required
      />
    </div>;
  }

  return <form className="space-y-3" onSubmit={submit}>
    <Input id="gateway-route-alias" name="route-alias" label={intl.formatMessage({ defaultMessage: 'Model alias' })} defaultValue={route?.alias} readOnly={Boolean(route)} required pattern="[a-z0-9][a-z0-9._\-]{0,63}" maxLength={64} />
    {destination('primary', route?.targets[0])}
    {fallback ? destination('fallback', route?.targets[1]) : null}
    <label className="flex items-center gap-1.5 text-xs">
      <input type="checkbox" checked={fallback} onChange={(event) => setFallback(event.target.checked)} />
      {intl.formatMessage({ defaultMessage: 'Enable fallback' })}
    </label>
    <div className="flex flex-wrap gap-4">
      <PolicyCheckbox name="route-eu" label={intl.formatMessage({ defaultMessage: 'Require EU residency' })} defaultChecked={route?.euOnly} />
      <PolicyCheckbox name="route-private" label={intl.formatMessage({ defaultMessage: 'Require private inference' })} defaultChecked={route?.privateOnly} />
    </div>
    <div className="flex flex-wrap gap-2">
      <Button type="submit" disabled={pending || !connectors.length}>
        {!route && <Plus className="size-4" aria-hidden="true" />}
        {intl.formatMessage({ defaultMessage: 'Save route' })}
      </Button>
      {route && <>
        <Button type="button" variant="ghost" onClick={onCancel}>{intl.formatMessage({ defaultMessage: 'Cancel' })}</Button>
        <Button type="button" variant="ghost" disabled={pending} onClick={() => onRemove(route.alias)}>{intl.formatMessage({ defaultMessage: 'Remove route' })}</Button>
      </>}
    </div>
  </form>;
}
