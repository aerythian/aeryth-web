import { useState, type FormEvent } from 'react';
import { Box, KeyRound, Play, Plus, Square, Terminal, Trash2 } from 'lucide-react';
import { defineMessages, useIntl } from 'react-intl';
import { Badge, Button, Card, colors, Input, surfaces } from '@/ui-elements';
import { DANGER } from '@/ui-elements/brutalist';
import type { Sandbox, SandboxRun, SandboxRuntime, SandboxState } from '@/app/api/sandboxes';
import { useSandboxHistory, useSandboxes } from '@/app/hooks/use-sandboxes';
import { SandboxSettings } from './sandbox-panels';

const runtimeNames = { python: 'Python 3.12', node: 'Node.js 22' } as const;
const views = defineMessages({
  overview: { defaultMessage: 'Overview' },
  settings: { defaultMessage: 'Settings' },
  activity: { defaultMessage: 'Activity' },
});
const states = defineMessages({
  starting: { defaultMessage: 'Starting' },
  running: { defaultMessage: 'Running' },
  completed: { defaultMessage: 'Completed' },
  failed: { defaultMessage: 'Failed' },
  stopped: { defaultMessage: 'Stopped' },
  'timed-out': { defaultMessage: 'Timed out' },
});
const plainExamples: Record<SandboxRuntime, string> = {
  python: 'import os\n\nprint(f"Python sandbox is ready (uid {os.getuid()}).")',
  node: 'console.log(`Node.js sandbox is ready (uid ${process.getuid()}).`);',
};
const gatewayExamples: Record<SandboxRuntime, string> = {
  python: `import json
import os
from urllib.request import Request, urlopen

body = {"model": os.environ["AERYTH_GATEWAY_MODEL"],
        "messages": [{"role": "user", "content": "Name three ways to evaluate a model."}]}
request = Request(os.environ["AERYTH_GATEWAY_URL"] + "/chat/completions",
                  data=json.dumps(body).encode(), headers={
                      "Content-Type": "application/json",
                      "Authorization": "Bearer " + os.environ["AERYTH_GATEWAY_TOKEN"],
                  })
with urlopen(request, timeout=30) as response:
    print(json.load(response)["choices"][0]["message"]["content"])`,
  node: `const { AERYTH_GATEWAY_URL, AERYTH_GATEWAY_MODEL, AERYTH_GATEWAY_TOKEN } = process.env;
const response = await fetch(AERYTH_GATEWAY_URL + '/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + AERYTH_GATEWAY_TOKEN,
  },
  body: JSON.stringify({
    model: AERYTH_GATEWAY_MODEL,
    messages: [{ role: 'user', content: 'Name three ways to evaluate a model.' }],
  }),
});
if (!response.ok) throw new Error('Inference returned ' + response.status);
console.log((await response.json()).choices[0].message.content);`,
};

const isActive = (state?: SandboxState) => state === 'starting' || state === 'running';

export function SandboxesPage() {
  const intl = useIntl();
  const query = useSandboxes();
  const { data } = query.list;
  const [selectedId, setSelectedId] = useState('');
  const [creating, setCreating] = useState(false);
  const selected = data?.environments.find((sandbox) => sandbox.id === selectedId) ?? data?.environments[0];
  const error = [query.list, query.create, query.configure, query.setSecret, query.removeSecret, query.start, query.stop]
    .find((item) => item.error)?.error?.message;

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    query.create.mutate([String(fields.get('name')).trim(), fields.get('runtime') === 'node' ? 'node' : 'python'], {
      onSuccess: ({ id }) => { setSelectedId(id); setCreating(false); },
    });
  }

  return (
    <div className="mx-auto w-full max-w-[1536px] space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="m-0 flex items-center gap-3 border-0 p-0 text-3xl font-bold tracking-tight">
            <Box className="size-7 shrink-0" style={{ color: colors.accent }} aria-hidden="true" />
            {intl.formatMessage({ defaultMessage: 'Sandboxes' })}
          </h1>
          <p className="mt-2 text-sm normal-case" style={{ color: colors.muted }}>
            {intl.formatMessage({ defaultMessage: 'Run isolated environments with scoped secrets and gateway-only egress.' })}
          </p>
        </div>
        <Button type="button" variant="ghost" aria-expanded={creating} onClick={() => setCreating(!creating)}>
          <Plus className="size-4" aria-hidden="true" />{intl.formatMessage({ defaultMessage: 'New sandbox' })}
        </Button>
      </header>
      {error && <p role="alert" className="break-words text-sm normal-case" style={{ color: DANGER }}>{error}</p>}
      {query.list.isPending && <p role="status">{intl.formatMessage({ defaultMessage: 'Loading…' })}</p>}
      {data && !data.runnerEnabled && <p className="border p-3 text-sm normal-case" style={surfaces.panel}>
        {intl.formatMessage({ defaultMessage: 'The sandbox runner is not configured on this server.' })}
      </p>}
      {creating && <Card>
        <form onSubmit={create} className="grid items-end gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <Input id="sandbox-name" name="name" label={intl.formatMessage({ defaultMessage: 'Sandbox name' })} required pattern="[a-z0-9][a-z0-9\-]*" maxLength={32} />
          <label className="space-y-1.5">
            <span className="text-xs font-bold">{intl.formatMessage({ defaultMessage: 'Runtime' })}</span>
            <select name="runtime" aria-label={intl.formatMessage({ defaultMessage: 'Runtime' })} className="block w-full border-2 px-3 py-2" style={surfaces.field}>
              {Object.entries(runtimeNames).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <Button type="submit" disabled={query.create.isPending}>{intl.formatMessage({ defaultMessage: 'Create sandbox' })}</Button>
        </form>
      </Card>}

      {data && (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
          <Card title={intl.formatMessage({ defaultMessage: 'Environments' })}>
            {data.environments.length ? (
              <ul className="m-0 list-none divide-y p-0" aria-label={intl.formatMessage({ defaultMessage: 'Sandbox environments' })}>
                {data.environments.map((sandbox) => (
                  <li key={sandbox.id}>
                    <button type="button" aria-pressed={sandbox.id === selected?.id} onClick={() => setSelectedId(sandbox.id)}
                      className="flex w-full flex-wrap items-center justify-between gap-2 border-x-0 border-y-0 border-l-4 px-3 py-3 text-left"
                      style={{ color: colors.fg, borderColor: sandbox.id === selected?.id ? colors.accent : 'transparent', background: sandbox.id === selected?.id ? colors.grid : colors.bg }}>
                      <span className="min-w-0">
                        <strong className="block break-all text-sm">{sandbox.name}</strong>
                        <span className="block text-xs" style={{ color: colors.muted }}>{runtimeNames[sandbox.runtime]}</span>
                      </span>
                      <RunStatus state={sandbox.latestRun?.state} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="p-4 text-sm normal-case">{intl.formatMessage({ defaultMessage: 'Create a sandbox to run your first workload.' })}</p>}
          </Card>
          {selected && <SandboxDetails key={selected.id} sandbox={selected} query={query} aliases={data.modelAliases} ready={data.runnerEnabled} />}
        </div>
      )}
    </div>
  );
}

function RunStatus({ state }: { state?: SandboxState }) {
  const intl = useIntl();
  return <Badge accent={isActive(state) || state === 'completed'}>{state
    ? intl.formatMessage(states[state])
    : intl.formatMessage({ defaultMessage: 'Idle' })}</Badge>;
}

function SandboxDetails({ sandbox, query, aliases, ready }: {
  sandbox: Sandbox;
  query: ReturnType<typeof useSandboxes>;
  aliases: string[];
  ready: boolean;
}) {
  const intl = useIntl();
  const [view, setView] = useState<keyof typeof views>('overview');
  const [script, setScript] = useState(plainExamples[sandbox.runtime]);
  const [alias, setAlias] = useState('');
  const [secretError, setSecretError] = useState('');
  const running = isActive(sandbox.latestRun?.state);
  const gatewayOnly = sandbox.config.network === 'gateway';
  const selectedAlias = aliases.includes(alias) ? alias : aliases[0];

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (script.trim()) query.start.mutate([sandbox.id, script, gatewayOnly ? selectedAlias : undefined]);
  }

  function storeSecret(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setSecretError('');
    query.setSecret.mutate([sandbox.id, String(fields.get('secret-name')).trim(), String(fields.get('secret-value'))], {
      onError: (error) => setSecretError(error.message),
      onSettled: () => query.setSecret.reset(),
    });
    form.reset();
  }

  return (
    <div className="min-w-0 space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4" style={surfaces.panel}>
          <h2 className="m-0 break-all border-0 p-0 text-lg">{sandbox.name}</h2>
          <RunStatus state={sandbox.latestRun?.state} />
        </div>
        <dl className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
          <div><dt className="text-xs">{intl.formatMessage({ defaultMessage: 'Runtime' })}</dt><dd className="mt-1 font-mono text-sm">{runtimeNames[sandbox.runtime]}</dd></div>
          <div><dt className="text-xs">{intl.formatMessage({ defaultMessage: 'Resources' })}</dt><dd className="mt-1 font-mono text-sm">{intl.formatMessage({ defaultMessage: '{cpu, number} vCPU · {memory, number} GiB' }, sandbox.config)}</dd></div>
          <div><dt className="text-xs">{intl.formatMessage({ defaultMessage: 'Network access' })}</dt><dd className="mt-1 text-sm">{gatewayOnly ? intl.formatMessage({ defaultMessage: 'Gateway only' }) : intl.formatMessage({ defaultMessage: 'Network disabled' })}</dd></div>
          <div><dt className="text-xs">{intl.formatMessage({ defaultMessage: 'Run timeout' })}</dt><dd className="mt-1 text-sm">{intl.formatMessage({ defaultMessage: '{count, number} min' }, { count: sandbox.config.timeout })}</dd></div>
        </dl>
      </Card>
      <div className="flex flex-wrap gap-2" role="group" aria-label={intl.formatMessage({ defaultMessage: 'Sandbox views' })}>
        {(Object.keys(views) as (keyof typeof views)[]).map((item) => (
          <Button key={item} type="button" size="sm" variant={view === item ? 'accent' : 'ghost'} aria-pressed={view === item} onClick={() => setView(item)}>
            {intl.formatMessage(views[item])}
          </Button>
        ))}
      </div>

      {view === 'settings' && <SandboxSettings key={JSON.stringify(sandbox.config)} config={sandbox.config}
        running={running || query.configure.isPending} onSave={(config) => query.configure.mutate([sandbox.id, config])} />}
      {view === 'activity' && <RunHistory sandbox={sandbox} />}
      {view === 'overview' && <>
        <Card title={intl.formatMessage({ defaultMessage: 'Run a workload' })}>
          <form onSubmit={start} className="space-y-3 p-4">
            {gatewayOnly && (
              <div className="flex flex-wrap items-end gap-2">
                <label className="min-w-0 flex-1 space-y-1.5">
                  <span className="text-xs font-bold">{intl.formatMessage({ defaultMessage: 'Gateway model alias' })}</span>
                  <select aria-label={intl.formatMessage({ defaultMessage: 'Gateway model alias' })} value={selectedAlias ?? ''} className="block w-full border-2 px-3 py-2" style={surfaces.field} onChange={(event) => setAlias(event.target.value)}>
                    {!aliases.length && <option value="">{intl.formatMessage({ defaultMessage: 'No gateway routes available' })}</option>}
                    {aliases.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
                <Button type="button" variant="ghost" disabled={running} onClick={() => setScript(gatewayExamples[sandbox.runtime])}>
                  {intl.formatMessage({ defaultMessage: 'Load gateway example' })}
                </Button>
              </div>
            )}
            <label className="block space-y-1.5">
              <span className="text-xs font-bold">{intl.formatMessage({ defaultMessage: 'Workload code' })}</span>
              <textarea aria-label={intl.formatMessage({ defaultMessage: 'Workload code' })} value={script}
                onChange={(event) => setScript(event.target.value)} maxLength={24000} spellCheck={false} rows={8} required disabled={running}
                className="block w-full resize-y border-2 px-3 py-2 font-mono text-sm" style={surfaces.field} />
            </label>
            <div className="flex flex-wrap gap-2">
              {running ? (
                <Button type="button" variant="ghost" disabled={query.stop.isPending} onClick={() => query.stop.mutate(sandbox.id)}>
                  <Square className="size-4" aria-hidden="true" />{intl.formatMessage({ defaultMessage: 'Stop sandbox' })}
                </Button>
              ) : (
                <Button type="submit" disabled={!ready || query.start.isPending || !script.trim() || (gatewayOnly && !selectedAlias)}>
                  <Play className="size-4" aria-hidden="true" />{intl.formatMessage({ defaultMessage: 'Run sandbox' })}
                </Button>
              )}
            </div>
          </form>
        </Card>
        <div className="grid items-start gap-4 2xl:grid-cols-2">
          <Card title={<span className="flex items-center gap-2"><Terminal className="size-4" aria-hidden="true" />{intl.formatMessage({ defaultMessage: 'Run output' })}</span>}>
            <div className="p-4"><RunOutput run={sandbox.latestRun} /></div>
          </Card>
          <Card title={<span className="flex items-center gap-2"><KeyRound className="size-4" aria-hidden="true" />{intl.formatMessage({ defaultMessage: 'Sandbox secrets' })}</span>}>
            <div className="space-y-3 p-4">
              {sandbox.secrets.map((secret) => (
                <div key={secret} className="flex flex-wrap items-center justify-between gap-2 border-b pb-1">
                  <code className="break-all text-xs">{secret} · ••••••</code>
                  <Button type="button" size="sm" variant="ghost" disabled={query.removeSecret.isPending}
                    aria-label={intl.formatMessage({ defaultMessage: 'Remove secret {name}' }, { name: secret })}
                    onClick={() => query.removeSecret.mutate([sandbox.id, secret])}><Trash2 className="size-4" aria-hidden="true" /></Button>
                </div>
              ))}
              <form onSubmit={storeSecret} autoComplete="off" className="grid items-end gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                <Input id="sandbox-secret-name" name="secret-name" label={intl.formatMessage({ defaultMessage: 'Variable name' })} required pattern="[A-Z_][A-Z0-9_]*" maxLength={64} />
                <Input id="sandbox-secret-value" name="secret-value" type="password" autoComplete="new-password" label={intl.formatMessage({ defaultMessage: 'Secret value' })} required maxLength={2048} />
                <Button type="submit" variant="ghost" disabled={query.setSecret.isPending}>{intl.formatMessage({ defaultMessage: 'Save secret' })}</Button>
              </form>
              {secretError && <p role="alert" className="text-xs normal-case" style={{ color: DANGER }}>{secretError}</p>}
              <p className="text-xs normal-case" style={{ color: colors.muted }}>
                {intl.formatMessage({ defaultMessage: 'Values are encrypted and injected into this sandbox on the next run.' })}
              </p>
            </div>
          </Card>
        </div>
      </>}
    </div>
  );
}

function RunOutput({ run }: { run: SandboxRun | null }) {
  const intl = useIntl();
  const empty = isActive(run?.state)
    ? intl.formatMessage({ defaultMessage: 'Waiting for program output…' })
    : intl.formatMessage({ defaultMessage: 'No program output.' });

  return <pre className="m-0 min-h-20 max-h-64 overflow-auto whitespace-pre-wrap break-words border p-3 text-xs" style={surfaces.panel}>{run?.output || empty}</pre>;
}

function RunHistory({ sandbox }: { sandbox: Sandbox }) {
  const intl = useIntl();
  const history = useSandboxHistory(sandbox.id, isActive(sandbox.latestRun?.state));
  return <Card title={intl.formatMessage({ defaultMessage: 'Run history' })}>
    <div className="space-y-2 p-4">
      {history.isPending && <p role="status">{intl.formatMessage({ defaultMessage: 'Loading…' })}</p>}
      {history.isError && <Button type="button" onClick={() => void history.refetch()}>{intl.formatMessage({ defaultMessage: 'Try again' })}</Button>}
      {history.data?.length === 0 && <p className="text-sm normal-case">{intl.formatMessage({ defaultMessage: 'No runs yet.' })}</p>}
      {history.data?.map((run) => (
        <details key={run.id} className="border p-3" style={surfaces.panel}>
          <summary className="cursor-pointer">
            <RunStatus state={run.state} />{' · '}{intl.formatDate(run.createdAt)}{' '}{intl.formatTime(run.createdAt)}
            {run.exitCode !== null && <> · {intl.formatMessage({ defaultMessage: 'Exit code {code, number}' }, { code: run.exitCode })}</>}
          </summary>
          <div className="mt-3"><RunOutput run={run} /></div>
        </details>
      ))}
    </div>
  </Card>;
}
