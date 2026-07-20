import { FormEvent, useState } from 'react';
import { Key, Plus, Copy, Check, Trash2, Sparkles, ShieldCheck, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { useApiKeys, useProvisionKey, useAddKey, useRevokeKey } from '@/app/hooks/use-keys';
import type { ApiKeyView, ProvisionedKey } from '@/app/api/keys';
import { Card, Button, Input } from '@/ui-elements';
import { useIntl } from 'react-intl';

const grid = {
  backgroundColor: 'var(--brutalist-grid)',
  borderColor: 'var(--brutalist-border)',
};
const fieldStyle = {
  backgroundColor: 'var(--brutalist-bg)',
  color: 'var(--brutalist-fg)',
  borderColor: 'var(--brutalist-border)',
};
const accentBtn = {
  backgroundColor: 'var(--brutalist-accent)',
  borderColor: 'var(--brutalist-accent)',
  color: 'var(--brutalist-bg)',
};

function ErrorLine({ message }: { message: string }) {
  return (
    <div
      className="px-3 py-2 text-xs font-bold tracking-widest border-2 flex items-start gap-2"
      style={{
        backgroundColor: 'var(--brutalist-grid)',
        borderColor: 'var(--brutalist-fg)',
        color: 'var(--brutalist-fg)',
      }}
    >
      <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
      <span>{message.toUpperCase()}</span>
    </div>
  );
}

export function KeysPage() {
  const intl = useIntl();
  const { data: keys, isLoading } = useApiKeys();
  const provision = useProvisionKey();
  const addKey = useAddKey();
  const revoke = useRevokeKey();

  // Provision form
  const [provName, setProvName] = useState('');
  const [provLimit, setProvLimit] = useState('');

  // BYOK form
  const [byokProvider, setByokProvider] = useState('');
  const [byokName, setByokName] = useState('');
  const [byokSecret, setByokSecret] = useState('');
  const [byokLimit, setByokLimit] = useState('');

  // One-time secret reveal + copy state
  const [revealed, setRevealed] = useState<ProvisionedKey | null>(null);
  const [copied, setCopied] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  const handleProvision = async (e: FormEvent) => {
    e.preventDefault();
    const minted = await provision.mutateAsync({
      name: provName.trim() || undefined,
      limitUsd: provLimit ? Number(provLimit) : undefined,
    });
    setRevealed(minted);
    setShowSecret(false);
    setProvName('');
    setProvLimit('');
  };

  const handleAddKey = async (e: FormEvent) => {
    e.preventDefault();
    await addKey.mutateAsync({
      provider: byokProvider.trim(),
      name: byokName.trim(),
      key: byokSecret,
      limitUsd: byokLimit ? Number(byokLimit) : undefined,
    });
    setByokProvider('');
    setByokName('');
    setByokSecret('');
    setByokLimit('');
  };

  const copySecret = async () => {
    if (!revealed) return;
    await navigator.clipboard.writeText(revealed.key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* HEADER */}
      <div>
        <div className="flex items-center gap-3">
          <Key className="h-7 w-7" style={{ color: 'var(--brutalist-accent)' }} />
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--brutalist-fg)' }}>
            {intl.formatMessage({ defaultMessage: 'API Keys' })}
          </h1>
        </div>
        <p className="text-xs tracking-widest mt-2" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({
            defaultMessage: 'Provision managed keys or register your own — bound to your account',
          })}
        </p>
      </div>

      {/* ONE-TIME SECRET REVEAL */}
      {revealed && (
        <Card className="p-6" style={{ borderColor: 'var(--brutalist-accent)' }}>
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
            <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
              {intl.formatMessage({ defaultMessage: 'KEY CREATED — COPY IT NOW' })}
            </h2>
          </div>
          <p className="text-9px tracking-widest mb-4" style={{ color: 'var(--brutalist-muted)' }}>
            {intl.formatMessage({ defaultMessage: 'This secret is shown once and cannot be retrieved again.' })}
          </p>
          <div className="flex items-stretch gap-2">
            <code
              className="flex-1 px-3 py-2 border-2 text-xs font-mono break-all"
              style={{ ...fieldStyle, color: 'var(--brutalist-fg)' }}
            >
              {showSecret ? revealed.key : '•'.repeat(40)}
            </code>
            <button
              type="button"
              onClick={() => setShowSecret((v) => !v)}
              aria-label={
                showSecret
                  ? intl.formatMessage({ defaultMessage: 'Hide key' })
                  : intl.formatMessage({ defaultMessage: 'Show key' })
              }
              title={
                showSecret
                  ? intl.formatMessage({ defaultMessage: 'Hide key' })
                  : intl.formatMessage({ defaultMessage: 'Show key' })
              }
              className="px-4 border-2 text-xs font-bold tracking-widest flex items-center gap-2"
              style={fieldStyle}
            >
              {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showSecret
                ? intl.formatMessage({ defaultMessage: 'HIDE' })
                : intl.formatMessage({ defaultMessage: 'SHOW' })}
            </button>
            <button
              type="button"
              onClick={copySecret}
              className="px-4 border-2 text-xs font-bold tracking-widest flex items-center gap-2"
              style={accentBtn}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied
                ? intl.formatMessage({ defaultMessage: 'COPIED' })
                : intl.formatMessage({ defaultMessage: 'COPY' })}
            </button>
          </div>
          <button
            onClick={() => setRevealed(null)}
            className="mt-4 text-9px font-bold tracking-widest"
            style={{ color: 'var(--brutalist-muted)' }}
          >
            {intl.formatMessage({ defaultMessage: "▸ DISMISS (I'VE SAVED IT)" })}
          </button>
        </Card>
      )}

      {/* TWO ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PROVISION */}
        <Card>
          <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
            <Sparkles className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
            <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
              {intl.formatMessage({ defaultMessage: 'GENERATE OPENROUTER KEY' })}
            </h2>
          </div>
          <form onSubmit={handleProvision} className="p-5 space-y-4">
            <p className="text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
              {intl.formatMessage({ defaultMessage: 'Mints a managed OpenRouter key, tracked against your usage.' })}
            </p>
            <Input
              label={intl.formatMessage({ defaultMessage: 'Label (optional)' })}
              placeholder={intl.formatMessage({ defaultMessage: 'OpenRouter — laptop' })}
              value={provName}
              onChange={(e) => setProvName(e.target.value)}
            />
            <Input
              label={intl.formatMessage({ defaultMessage: 'Monthly limit USD (optional)' })}
              type="number"
              min={0}
              step="0.01"
              placeholder="20"
              value={provLimit}
              onChange={(e) => setProvLimit(e.target.value)}
            />
            {provision.isError && <ErrorLine message={(provision.error as Error).message} />}
            <Button type="submit" variant="accent" size="lg" disabled={provision.isPending}>
              <Sparkles className="h-4 w-4" />
              {provision.isPending
                ? intl.formatMessage({ defaultMessage: 'GENERATING...' })
                : intl.formatMessage({ defaultMessage: 'GENERATE KEY ▸' })}
            </Button>
          </form>
        </Card>

        {/* BYOK */}
        <Card>
          <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
            <Plus className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
            <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
              {intl.formatMessage({ defaultMessage: 'BRING YOUR OWN KEY' })}
            </h2>
          </div>
          <form onSubmit={handleAddKey} className="p-5 space-y-4">
            <p className="text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
              {intl.formatMessage({
                defaultMessage: 'Register an existing provider key. Stored encrypted, never shown again.',
              })}
            </p>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label={intl.formatMessage({ defaultMessage: 'Provider' })}
                required
                placeholder="anthropic"
                value={byokProvider}
                onChange={(e) => setByokProvider(e.target.value)}
              />
              <Input
                label={intl.formatMessage({ defaultMessage: 'Label' })}
                required
                placeholder={intl.formatMessage({ defaultMessage: 'Anthropic — personal' })}
                value={byokName}
                onChange={(e) => setByokName(e.target.value)}
              />
            </div>
            <Input
              label={intl.formatMessage({ defaultMessage: 'API Key Secret' })}
              required
              type="password"
              minLength={8}
              placeholder="sk-ant-..."
              value={byokSecret}
              onChange={(e) => setByokSecret(e.target.value)}
            />
            <Input
              label={intl.formatMessage({ defaultMessage: 'Monthly limit USD (optional)' })}
              type="number"
              min={0}
              step="0.01"
              placeholder="20"
              value={byokLimit}
              onChange={(e) => setByokLimit(e.target.value)}
            />
            {addKey.isError && <ErrorLine message={(addKey.error as Error).message} />}
            <Button type="submit" variant="accent" size="lg" disabled={addKey.isPending}>
              <Plus className="h-4 w-4" />
              {addKey.isPending
                ? intl.formatMessage({ defaultMessage: 'ADDING...' })
                : intl.formatMessage({ defaultMessage: 'ADD KEY ▸' })}
            </Button>
          </form>
        </Card>
      </div>

      {/* KEY LIST */}
      <Card>
        <div className="p-5 border-b-2" style={grid}>
          <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
            {keys
              ? intl.formatMessage({ defaultMessage: 'YOUR KEYS [ {count} ]' }, { count: keys.length })
              : intl.formatMessage({ defaultMessage: 'YOUR KEYS' })}
          </h2>
        </div>
        {isLoading ? (
          <div className="p-5 space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ))}
          </div>
        ) : !keys || keys.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
              {intl.formatMessage({ defaultMessage: 'NO KEYS YET — GENERATE OR ADD ONE ABOVE' })}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--brutalist-grid)' }}>
                  {[
                    intl.formatMessage({ defaultMessage: 'Name' }),
                    intl.formatMessage({ defaultMessage: 'Provider' }),
                    intl.formatMessage({ defaultMessage: 'Source' }),
                    intl.formatMessage({ defaultMessage: 'Limit' }),
                    intl.formatMessage({ defaultMessage: 'Status' }),
                    intl.formatMessage({ defaultMessage: 'Created' }),
                    '',
                  ].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '0.75rem 1rem',
                        textAlign: h === '' ? 'right' : 'left',
                        fontSize: '11px',
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: 'var(--brutalist-fg)',
                        borderBottom: '2px solid var(--brutalist-accent)',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {keys.map((k, idx) => (
                  <KeyRow
                    key={k.id}
                    apiKey={k}
                    striped={idx % 2 === 0}
                    onRevoke={() => revoke.mutate(k.id)}
                    revoking={revoke.isPending}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function KeyRow({
  apiKey,
  striped,
  onRevoke,
  revoking,
}: {
  apiKey: ApiKeyView;
  striped: boolean;
  onRevoke: () => void;
  revoking: boolean;
}) {
  const intl = useIntl();
  const isProvisioned = apiKey.source === 'provisioned';
  const cellStyle: React.CSSProperties = {
    padding: '0.75rem 1rem',
    fontSize: '13px',
    color: 'var(--brutalist-fg)',
    borderBottom: '1px solid var(--brutalist-border)',
  };
  return (
    <tr style={{ backgroundColor: striped ? 'var(--brutalist-grid)' : 'var(--brutalist-bg)' }}>
      <td style={{ ...cellStyle, fontWeight: 600 }}>{apiKey.name}</td>
      <td style={{ ...cellStyle, textTransform: 'uppercase' }}>{apiKey.provider}</td>
      <td style={cellStyle}>
        <span
          className="inline-block px-2 py-0.5 text-9px font-bold tracking-widest border"
          style={
            isProvisioned
              ? {
                  backgroundColor: 'var(--brutalist-accent)',
                  color: 'var(--brutalist-bg)',
                  borderColor: 'var(--brutalist-accent)',
                }
              : {
                  backgroundColor: 'var(--brutalist-grid)',
                  color: 'var(--brutalist-muted)',
                  borderColor: 'var(--brutalist-border)',
                }
          }
        >
          {isProvisioned ? intl.formatMessage({ defaultMessage: 'MANAGED' }) : 'BYOK'}
        </span>
      </td>
      <td style={{ ...cellStyle, fontFamily: 'monospace' }}>
        {apiKey.limitUsd ? intl.formatNumber(Number(apiKey.limitUsd), { style: 'currency', currency: 'USD' }) : '—'}
      </td>
      <td style={cellStyle}>
        <span
          className="text-9px font-bold tracking-widest"
          style={{ color: apiKey.disabled ? 'var(--brutalist-fg)' : 'var(--brutalist-muted)' }}
        >
          ■{' '}
          {apiKey.disabled
            ? intl.formatMessage({ defaultMessage: 'REVOKED' })
            : intl.formatMessage({ defaultMessage: 'ACTIVE' })}
        </span>
      </td>
      <td style={{ ...cellStyle, color: 'var(--brutalist-muted)', fontSize: '11px' }}>
        {intl.formatDate(apiKey.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}
      </td>
      <td style={{ ...cellStyle, textAlign: 'right' }}>
        {!apiKey.disabled && (
          <button
            onClick={onRevoke}
            disabled={revoking}
            title={intl.formatMessage({ defaultMessage: 'Revoke key' })}
            className="inline-flex items-center gap-1 px-2 py-1 border text-9px font-bold tracking-widest disabled:opacity-50"
            style={{
              borderColor: 'var(--brutalist-fg)',
              color: 'var(--brutalist-fg)',
              backgroundColor: 'transparent',
            }}
          >
            <Trash2 className="h-3 w-3" />
            {intl.formatMessage({ defaultMessage: 'REVOKE' })}
          </button>
        )}
      </td>
    </tr>
  );
}
