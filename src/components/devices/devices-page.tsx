import { useState, type FormEvent } from 'react';
import { AlertTriangle, Cpu, KeyRound, MonitorCog, Plus, Save } from 'lucide-react';
import { useDevices, useKeyIdentities, useUpsertDevice, useUpsertKeyIdentity } from '@/app/hooks/use-devices';
import { useMembers } from '@/app/hooks/use-workspace';
import type { DeviceIdentity, KeyIdentity } from '@/app/api/devices';
import type { Member } from '@/app/api/workspace';
import { Card, Input } from '@/ui-elements';
import { accentBtn, DANGER, field, grid } from '@/ui-elements/brutalist';
import { useIntl } from 'react-intl';

export function DevicesPage() {
  const intl = useIntl();
  const { data: devices = [], isLoading: devicesLoading, error: devicesError } = useDevices();
  const { data: keyIdentities = [], isLoading: keysLoading, error: keysError } = useKeyIdentities();
  const { data: members = [] } = useMembers();
  const upsertDevice = useUpsertDevice();
  const upsertKeyIdentity = useUpsertKeyIdentity();
  const [deviceForm, setDeviceForm] = useState({ ip: '', userId: '', hostname: '' });
  const [keyForm, setKeyForm] = useState({ keySha256: '', userId: '' });

  const submitDevice = async (event: FormEvent) => {
    event.preventDefault();
    await upsertDevice.mutateAsync({ ...deviceForm, hostname: deviceForm.hostname || undefined });
    setDeviceForm({ ip: '', userId: '', hostname: '' });
  };

  const submitKey = async (event: FormEvent) => {
    event.preventDefault();
    await upsertKeyIdentity.mutateAsync({ ...keyForm, keySha256: keyForm.keySha256.trim().toLowerCase() });
    setKeyForm({ keySha256: '', userId: '' });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <MonitorCog className="h-7 w-7" style={{ color: 'var(--brutalist-accent)' }} />
        <div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--brutalist-fg)' }}>
            {intl.formatMessage({ defaultMessage: 'Device Identity' })}
          </h1>
          <p className="text-xs tracking-widest mt-1" style={{ color: 'var(--brutalist-muted)' }}>
            {intl.formatMessage({
              defaultMessage: 'Attribute observed AI traffic to an organization member or managed machine.',
            })}
          </p>
        </div>
      </div>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
            <Cpu className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
            <h2 className="text-sm font-bold tracking-widest">
              {intl.formatMessage({ defaultMessage: 'REGISTER DEVICE' })}
            </h2>
          </div>
          <form onSubmit={(event) => void submitDevice(event)} className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={intl.formatMessage({ defaultMessage: 'Source IP' })}
              value={deviceForm.ip}
              required
              placeholder="10.0.0.42"
              onChange={(event) => setDeviceForm((form) => ({ ...form, ip: event.target.value }))}
            />
            <Input
              label={intl.formatMessage({ defaultMessage: 'Hostname' })}
              value={deviceForm.hostname}
              placeholder="laptop-42"
              onChange={(event) => setDeviceForm((form) => ({ ...form, hostname: event.target.value }))}
            />
            <div className="sm:col-span-2">
              <MemberSelect
                value={deviceForm.userId}
                members={members}
                onChange={(userId) => setDeviceForm((form) => ({ ...form, userId }))}
              />
            </div>
            <button
              type="submit"
              disabled={upsertDevice.isPending || !members.length}
              className="sm:col-span-2 px-4 py-2 border-2 text-xs font-bold tracking-widest flex items-center justify-center gap-2 disabled:opacity-50"
              style={accentBtn}
            >
              <Plus className="h-4 w-4" />
              {upsertDevice.isPending
                ? intl.formatMessage({ defaultMessage: 'SAVING...' })
                : intl.formatMessage({ defaultMessage: 'REGISTER DEVICE' })}
            </button>
          </form>
          {upsertDevice.isError && <ErrorLine message={(upsertDevice.error as Error).message} />}
        </Card>

        <Card>
          <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
            <KeyRound className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
            <h2 className="text-sm font-bold tracking-widest">
              {intl.formatMessage({ defaultMessage: 'REGISTER KEY FINGERPRINT' })}
            </h2>
          </div>
          <form onSubmit={(event) => void submitKey(event)} className="p-5 space-y-4">
            <Input
              label={intl.formatMessage({ defaultMessage: 'SHA-256 fingerprint' })}
              value={keyForm.keySha256}
              required
              pattern="[a-fA-F0-9]{64}"
              maxLength={64}
              placeholder={intl.formatMessage({ defaultMessage: '64 hexadecimal characters' })}
              onChange={(event) => setKeyForm((form) => ({ ...form, keySha256: event.target.value }))}
            />
            <MemberSelect
              value={keyForm.userId}
              members={members}
              onChange={(userId) => setKeyForm((form) => ({ ...form, userId }))}
            />
            <button
              type="submit"
              disabled={upsertKeyIdentity.isPending || !members.length}
              className="w-full px-4 py-2 border-2 text-xs font-bold tracking-widest flex items-center justify-center gap-2 disabled:opacity-50"
              style={accentBtn}
            >
              <Plus className="h-4 w-4" />
              {upsertKeyIdentity.isPending
                ? intl.formatMessage({ defaultMessage: 'SAVING...' })
                : intl.formatMessage({ defaultMessage: 'REGISTER FINGERPRINT' })}
            </button>
          </form>
          <p className="px-5 pb-5 text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
            {intl.formatMessage({
              defaultMessage: 'Only the SHA-256 fingerprint is stored. Never paste the raw API key.',
            })}
          </p>
          {upsertKeyIdentity.isError && <ErrorLine message={(upsertKeyIdentity.error as Error).message} />}
        </Card>
      </section>

      <Card>
        <div className="p-5 border-b-2 flex items-center justify-between gap-3" style={grid}>
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
            <h2 className="text-sm font-bold tracking-widest">
              {intl.formatMessage({ defaultMessage: 'KNOWN DEVICES [ {count} ]' }, { count: devices.length })}
            </h2>
          </div>
        </div>
        {devicesLoading ? (
          <LoadingLine />
        ) : devicesError ? (
          <ErrorLine message={(devicesError as Error).message} />
        ) : (
          <DeviceTable
            devices={devices}
            members={members}
            save={(input) => upsertDevice.mutateAsync(input)}
            saving={upsertDevice.isPending}
          />
        )}
      </Card>

      <Card>
        <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
          <KeyRound className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
          <h2 className="text-sm font-bold tracking-widest">
            {intl.formatMessage({ defaultMessage: 'KEY FINGERPRINTS [ {count} ]' }, { count: keyIdentities.length })}
          </h2>
        </div>
        {keysLoading ? (
          <LoadingLine />
        ) : keysError ? (
          <ErrorLine message={(keysError as Error).message} />
        ) : (
          <KeyIdentityTable
            identities={keyIdentities}
            members={members}
            save={(input) => upsertKeyIdentity.mutateAsync(input)}
            saving={upsertKeyIdentity.isPending}
          />
        )}
      </Card>
    </div>
  );
}

function DeviceTable({
  devices,
  members,
  save,
  saving,
}: {
  devices: DeviceIdentity[];
  members: Member[];
  save: (input: { ip: string; userId: string; hostname?: string }) => Promise<unknown>;
  saving: boolean;
}) {
  const intl = useIntl();
  if (!devices.length)
    return <EmptyLine message={intl.formatMessage({ defaultMessage: 'NO DEVICES HAVE BEEN REGISTERED' })} />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr style={{ backgroundColor: 'var(--brutalist-grid)' }}>
            {[
              intl.formatMessage({ defaultMessage: 'Source IP' }),
              intl.formatMessage({ defaultMessage: 'Hostname' }),
              intl.formatMessage({ defaultMessage: 'Owner' }),
              '',
            ].map((label) => (
              <th
                key={label}
                className="px-4 py-3 text-left text-9px font-bold tracking-widest border-b-2"
                style={{ borderColor: 'var(--brutalist-accent)' }}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {devices.map((device) => (
            <DeviceRow key={device.id} device={device} members={members} save={save} saving={saving} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DeviceRow({
  device,
  members,
  save,
  saving,
}: {
  device: DeviceIdentity;
  members: Member[];
  save: (input: { ip: string; userId: string; hostname?: string }) => Promise<unknown>;
  saving: boolean;
}) {
  const intl = useIntl();
  const [userId, setUserId] = useState(device.userId);
  const [hostname, setHostname] = useState(device.hostname ?? '');
  return (
    <tr style={{ borderBottom: '1px solid var(--brutalist-border)' }}>
      <td className="px-4 py-3 text-sm font-mono">{device.ip}</td>
      <td className="px-4 py-2">
        <input
          value={hostname}
          onChange={(event) => setHostname(event.target.value)}
          className="w-full min-w-32 px-2 py-1 border text-xs"
          style={field}
        />
      </td>
      <td className="px-4 py-2">
        <MemberSelect value={userId} members={members} includeValue={device.userId} onChange={setUserId} compact />
      </td>
      <td className="px-4 py-2 text-right">
        <button
          type="button"
          disabled={saving || !userId}
          onClick={() => void save({ ip: device.ip, userId, hostname: hostname || undefined })}
          className="p-2 border-2 disabled:opacity-50"
          style={accentBtn}
          title={intl.formatMessage({ defaultMessage: 'Save device mapping' })}
          aria-label={intl.formatMessage({ defaultMessage: 'Save device mapping' })}
        >
          <Save className="h-4 w-4" />
        </button>
      </td>
    </tr>
  );
}

function KeyIdentityTable({
  identities,
  members,
  save,
  saving,
}: {
  identities: KeyIdentity[];
  members: Member[];
  save: (input: { keySha256: string; userId: string }) => Promise<unknown>;
  saving: boolean;
}) {
  const intl = useIntl();
  if (!identities.length)
    return <EmptyLine message={intl.formatMessage({ defaultMessage: 'NO KEY FINGERPRINTS HAVE BEEN REGISTERED' })} />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr style={{ backgroundColor: 'var(--brutalist-grid)' }}>
            {[
              intl.formatMessage({ defaultMessage: 'Fingerprint' }),
              intl.formatMessage({ defaultMessage: 'Owner' }),
              '',
            ].map((label) => (
              <th
                key={label}
                className="px-4 py-3 text-left text-9px font-bold tracking-widest border-b-2"
                style={{ borderColor: 'var(--brutalist-accent)' }}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {identities.map((identity) => (
            <KeyIdentityRow key={identity.id} identity={identity} members={members} save={save} saving={saving} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function KeyIdentityRow({
  identity,
  members,
  save,
  saving,
}: {
  identity: KeyIdentity;
  members: Member[];
  save: (input: { keySha256: string; userId: string }) => Promise<unknown>;
  saving: boolean;
}) {
  const intl = useIntl();
  const [userId, setUserId] = useState(identity.userId);
  return (
    <tr style={{ borderBottom: '1px solid var(--brutalist-border)' }}>
      <td className="px-4 py-3 text-xs font-mono">
        {identity.keySha256.slice(0, 16)}...{identity.keySha256.slice(-8)}
      </td>
      <td className="px-4 py-2">
        <MemberSelect value={userId} members={members} includeValue={identity.userId} onChange={setUserId} compact />
      </td>
      <td className="px-4 py-2 text-right">
        <button
          type="button"
          disabled={saving || !userId}
          onClick={() => void save({ keySha256: identity.keySha256, userId })}
          className="p-2 border-2 disabled:opacity-50"
          style={accentBtn}
          title={intl.formatMessage({ defaultMessage: 'Save fingerprint mapping' })}
          aria-label={intl.formatMessage({ defaultMessage: 'Save fingerprint mapping' })}
        >
          <Save className="h-4 w-4" />
        </button>
      </td>
    </tr>
  );
}

function MemberSelect({
  value,
  members,
  onChange,
  includeValue,
  compact = false,
}: {
  value: string;
  members: Member[];
  onChange: (value: string) => void;
  includeValue?: string;
  compact?: boolean;
}) {
  const intl = useIntl();
  const hasCurrent = !!includeValue && !members.some((member) => member.id === includeValue);
  return (
    <div className={compact ? '' : 'space-y-2'}>
      {!compact && (
        <label className="block text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({ defaultMessage: 'Owner' })}
        </label>
      )}
      <select
        value={value}
        required
        onChange={(event) => onChange(event.target.value)}
        className="w-full px-3 py-2 border-2 text-sm focus:outline-none"
        style={field}
      >
        <option value="">{intl.formatMessage({ defaultMessage: 'Select member' })}</option>
        {hasCurrent && (
          <option value={includeValue}>
            {intl.formatMessage({ defaultMessage: '{id} (legacy identity)' }, { id: includeValue })}
          </option>
        )}
        {members.map((member) => (
          <option key={member.id} value={member.id}>
            {member.email}
          </option>
        ))}
      </select>
    </div>
  );
}

function LoadingLine() {
  const intl = useIntl();
  return (
    <div className="p-8 text-center text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
      {intl.formatMessage({ defaultMessage: 'LOADING...' })}
    </div>
  );
}
function EmptyLine({ message }: { message: string }) {
  return (
    <div className="p-8 text-center text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
      {message}
    </div>
  );
}
function ErrorLine({ message }: { message: string }) {
  return (
    <div
      className="m-5 p-3 border-2 flex items-start gap-2 text-xs font-bold tracking-widest"
      style={{ color: DANGER, borderColor: DANGER, backgroundColor: 'var(--brutalist-grid)' }}
    >
      <AlertTriangle className="h-4 w-4 shrink-0" />
      {message.toUpperCase()}
    </div>
  );
}
