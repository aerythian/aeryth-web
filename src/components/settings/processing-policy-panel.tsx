import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { AlertTriangle, Check, Loader2, LockKeyhole, ScanText, Shield } from 'lucide-react';
import { useIntl } from 'react-intl';
import type { ProcessingMode } from '@/app/api/analytics';
import { ApiError } from '@/app/api/client';
import { useProcessingPolicy, useUpdateProcessingPolicy } from '@/app/hooks/use-analytics';
import { Button, Input, useToast } from '@/ui-elements';
import { accentBtn, DANGER, grid } from '@/ui-elements/brutalist';

export function ProcessingPolicyPanel() {
  const intl = useIntl();
  const toast = useToast();
  const policy = useProcessingPolicy();
  const updatePolicy = useUpdateProcessingPolicy();
  const [mode, setMode] = useState<ProcessingMode>('rgpd');
  const [legalBasis, setLegalBasis] = useState('');
  const [dpiaRef, setDpiaRef] = useState('');
  const [cseInformed, setCseInformed] = useState(false);

  useEffect(() => {
    if (!policy.data) return;
    setMode(policy.data.mode);
    setLegalBasis(policy.data.legalBasis ?? '');
    setDpiaRef(policy.data.dpiaRef ?? '');
    setCseInformed(policy.data.cseInformed);
  }, [policy.data]);

  if (policy.isPending) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 p-6">
        <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--brutalist-accent)' }} />
        <span className="text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({ defaultMessage: 'Loading processing policy…' })}
        </span>
      </div>
    );
  }

  if (policy.isError) {
    return (
      <div className="p-5">
        <div className="border-2 p-5" style={{ borderColor: DANGER, color: DANGER }}>
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-bold tracking-widest">
                {intl.formatMessage({ defaultMessage: 'The processing policy could not be loaded' })}
              </p>
              <p className="mt-2 break-words text-9px tracking-widest">
                {errorMessage(policy.error, intl.formatMessage({ defaultMessage: 'Unexpected error' })).toUpperCase()}
              </p>
            </div>
          </div>
          <Button variant="ghost" className="mt-5" onClick={() => policy.refetch()}>
            {intl.formatMessage({ defaultMessage: 'Try again' })}
          </Button>
        </div>
      </div>
    );
  }

  const fullModeReady = legalBasis.trim() !== '' && dpiaRef.trim() !== '' && cseInformed;
  const unchanged =
    mode === policy.data.mode &&
    (mode === 'rgpd' ||
      (legalBasis.trim() === (policy.data.legalBasis ?? '') &&
        dpiaRef.trim() === (policy.data.dpiaRef ?? '') &&
        cseInformed === policy.data.cseInformed));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await updatePolicy.mutateAsync(
        mode === 'full' ? { mode, legalBasis: legalBasis.trim(), dpiaRef: dpiaRef.trim(), cseInformed } : { mode },
      );
      toast.success(intl.formatMessage({ defaultMessage: 'Processing policy updated' }));
    } catch (error) {
      toast.error(intl.formatMessage({ defaultMessage: 'Processing policy was not updated' }), {
        description: errorMessage(error, intl.formatMessage({ defaultMessage: 'Unexpected error' })),
      });
    }
  };

  const savedMode =
    policy.data.mode === 'full'
      ? intl.formatMessage({ defaultMessage: 'Content analysis' })
      : intl.formatMessage({ defaultMessage: 'Metadata only' });

  return (
    <form onSubmit={submit}>
      <dl
        className="grid grid-cols-1 gap-px border-b-2 sm:grid-cols-3"
        style={{ background: 'var(--brutalist-border)' }}
      >
        <StatusCell label={intl.formatMessage({ defaultMessage: 'Saved policy' })} value={savedMode} accent />
        <StatusCell
          label={intl.formatMessage({ defaultMessage: 'Scope' })}
          value={intl.formatMessage({ defaultMessage: 'Organization' })}
        />
        <StatusCell
          label={intl.formatMessage({ defaultMessage: 'Organization content policy' })}
          value={
            policy.data.mode === 'full'
              ? intl.formatMessage({ defaultMessage: 'Permitted' })
              : intl.formatMessage({ defaultMessage: 'Blocked' })
          }
        />
      </dl>

      <div className="space-y-8 p-5 sm:p-6">
        <fieldset>
          <legend className="mb-3 text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
            {intl.formatMessage({ defaultMessage: 'Select processing level' })}
          </legend>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <ModeOption
              index="01"
              checked={mode === 'rgpd'}
              title={intl.formatMessage({ defaultMessage: 'Metadata only' })}
              description={intl.formatMessage({
                defaultMessage: 'Usage, cost and model telemetry only. Prompt content is not captured or analyzed.',
              })}
              marker={intl.formatMessage({ defaultMessage: 'Safe default' })}
              icon={<Shield className="h-5 w-5" />}
              onChange={() => setMode('rgpd')}
            />
            <ModeOption
              index="02"
              checked={mode === 'full'}
              title={intl.formatMessage({ defaultMessage: 'Content analysis' })}
              description={intl.formatMessage({
                defaultMessage: 'Classifies prompts and enables semantic analysis with encrypted raw storage.',
              })}
              marker={intl.formatMessage({ defaultMessage: 'Restricted' })}
              icon={<ScanText className="h-5 w-5" />}
              onChange={() => setMode('full')}
            />
          </div>
        </fieldset>

        {mode === 'full' && (
          <section className="border-2" style={{ borderColor: 'var(--brutalist-accent)' }}>
            <div className="flex items-start gap-3 border-b-2 p-4" style={grid}>
              <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--brutalist-accent)' }} />
              <div>
                <h3 className="m-0 text-xs font-bold tracking-widest">
                  {intl.formatMessage({ defaultMessage: 'Compliance gate' })}
                </h3>
                <p className="mt-2 text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
                  {intl.formatMessage({
                    defaultMessage:
                      'All evidence is required before content analysis can be activated. Prompts may contain personal or sensitive data.',
                  })}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2">
              <Input
                id="processing-legal-basis"
                label={intl.formatMessage({ defaultMessage: 'Legal basis' })}
                value={legalBasis}
                onChange={(event) => setLegalBasis(event.target.value)}
                placeholder={intl.formatMessage({ defaultMessage: 'e.g. Legitimate interests' })}
                required
              />
              <Input
                id="processing-dpia-ref"
                label={intl.formatMessage({ defaultMessage: 'DPIA reference' })}
                value={dpiaRef}
                onChange={(event) => setDpiaRef(event.target.value)}
                placeholder={intl.formatMessage({ defaultMessage: 'e.g. DPIA-2026-001' })}
                required
              />
              <label
                className="flex cursor-pointer items-start gap-3 border-2 p-4 md:col-span-2"
                style={{ borderColor: cseInformed ? 'var(--brutalist-accent)' : 'var(--brutalist-border)' }}
              >
                <span
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border-2"
                  style={{
                    background: cseInformed ? 'var(--brutalist-accent)' : 'var(--brutalist-bg)',
                    borderColor: cseInformed ? 'var(--brutalist-accent)' : 'var(--brutalist-border)',
                    color: 'var(--brutalist-bg)',
                  }}
                >
                  {cseInformed && <Check className="h-3 w-3" />}
                </span>
                <input
                  type="checkbox"
                  checked={cseInformed}
                  onChange={(event) => setCseInformed(event.target.checked)}
                  className="sr-only"
                />
                <span>
                  <span className="block text-xs font-bold tracking-widest">
                    {intl.formatMessage({ defaultMessage: 'Employee representatives have been informed' })}
                  </span>
                  <span className="mt-2 block text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
                    {intl.formatMessage({
                      defaultMessage: 'Confirm that the applicable employee representative body has been informed.',
                    })}
                  </span>
                </span>
              </label>
            </div>
          </section>
        )}

        {mode === 'rgpd' && policy.data.mode === 'full' && (
          <div className="flex items-start gap-3 border-2 p-4" style={{ borderColor: DANGER, color: DANGER }}>
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="text-9px font-bold tracking-widest">
              {intl.formatMessage({
                defaultMessage:
                  'Switching to metadata only stops new content capture and analysis. It does not delete prompts already stored.',
              })}
            </p>
          </div>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t-2 p-5" style={grid}>
        <div>
          <p className="text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
            {intl.formatMessage({ defaultMessage: 'Last policy change' })}
          </p>
          <output className="mt-1 block text-xs font-bold tracking-widest">
            {policy.data.updatedAt
              ? intl.formatDate(new Date(policy.data.updatedAt), { dateStyle: 'medium', timeStyle: 'short' })
              : intl.formatMessage({ defaultMessage: 'Not yet recorded' })}
          </output>
        </div>
        <Button
          type="submit"
          disabled={updatePolicy.isPending || unchanged || (mode === 'full' && !fullModeReady)}
          style={accentBtn}
        >
          {updatePolicy.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {intl.formatMessage({ defaultMessage: 'Apply policy' })}
        </Button>
      </footer>
    </form>
  );
}

function StatusCell({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="p-4" style={{ background: 'var(--brutalist-bg)' }}>
      <dt className="text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
        {label}
      </dt>
      <dd
        className="mt-2 text-xs font-bold tracking-widest"
        style={{ color: accent ? 'var(--brutalist-accent)' : 'var(--brutalist-fg)' }}
      >
        {value}
      </dd>
    </div>
  );
}

function ModeOption({
  index,
  checked,
  title,
  description,
  marker,
  icon,
  onChange,
}: {
  index: string;
  checked: boolean;
  title: string;
  description: string;
  marker: string;
  icon: ReactNode;
  onChange: () => void;
}) {
  const intl = useIntl();

  return (
    <label
      className="relative grid min-h-44 cursor-pointer grid-cols-[auto_1fr] gap-x-4 gap-y-3 border-2 p-4"
      style={{
        background: checked ? 'var(--brutalist-grid)' : 'var(--brutalist-bg)',
        borderColor: checked ? 'var(--brutalist-accent)' : 'var(--brutalist-border)',
      }}
    >
      <input type="radio" name="processing-mode" checked={checked} onChange={onChange} className="sr-only" />
      <span className="flex h-9 w-9 items-center justify-center border-2" style={{ borderColor: 'currentColor' }}>
        {icon}
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-start justify-between gap-2">
          <span className="text-sm font-bold tracking-widest">{title}</span>
          <span className="text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
            {index} / {marker}
          </span>
        </span>
        <span
          className="mt-4 block text-9px leading-relaxed tracking-widest"
          style={{ color: 'var(--brutalist-muted)' }}
        >
          {description}
        </span>
      </span>
      <span
        className="col-span-2 mt-auto flex items-center gap-2 border-t pt-3 text-9px font-bold tracking-widest"
        style={{
          borderColor: 'var(--brutalist-border)',
          color: checked ? 'var(--brutalist-accent)' : 'var(--brutalist-muted)',
        }}
      >
        <span
          className="h-2 w-2"
          style={{ background: checked ? 'var(--brutalist-accent)' : 'var(--brutalist-border)' }}
        />
        {checked
          ? intl.formatMessage({ defaultMessage: 'Selected' })
          : intl.formatMessage({ defaultMessage: 'Select' })}
      </span>
    </label>
  );
}

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return fallback;
}
