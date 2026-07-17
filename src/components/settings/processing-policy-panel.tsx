import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, Shield, Sparkles } from 'lucide-react';
import { useIntl } from 'react-intl';
import { useProcessingPolicy, useUpdateProcessingPolicy } from '@/app/hooks/use-analytics';
import type { ProcessingMode } from '@/app/api/analytics';
import { ApiError } from '@/app/api/client';
import { useToast } from '@/ui-elements';
import { Button } from '@/ui-elements/ui/button';
import { Input } from '@/ui-elements/ui/input';
import { Label } from '@/ui-elements/ui/label';
import { Separator } from '@/ui-elements/ui/separator';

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
      <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        {intl.formatMessage({ defaultMessage: 'Loading processing policy…' })}
      </div>
    );
  }

  if (policy.isError) {
    return (
      <div className="space-y-4 border p-4" style={{ borderColor: 'var(--destructive)' }}>
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
          <div>
            <p className="font-bold">
              {intl.formatMessage({ defaultMessage: 'The processing policy could not be loaded' })}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {errorMessage(policy.error, intl.formatMessage({ defaultMessage: 'Unexpected error' }))}
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={() => policy.refetch()}>
          {intl.formatMessage({ defaultMessage: 'Try again' })}
        </Button>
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

  return (
    <form className="space-y-6" onSubmit={submit}>
      <div className="flex flex-wrap items-center justify-between gap-3 border p-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            {intl.formatMessage({ defaultMessage: 'Current organization mode' })}
          </p>
          <p className="mt-1 font-bold">
            {policy.data.mode === 'full'
              ? intl.formatMessage({ defaultMessage: 'Content analysis' })
              : intl.formatMessage({ defaultMessage: 'Metadata only' })}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
          <span
            className={`h-2.5 w-2.5 rounded-full ${policy.data.mode === 'full' ? 'bg-amber-500' : 'bg-emerald-500'}`}
          />
          {intl.formatMessage({ defaultMessage: 'Saved policy' })}
        </div>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-bold">
          {intl.formatMessage({ defaultMessage: 'Choose the processing level' })}
        </legend>
        <ModeOption
          checked={mode === 'rgpd'}
          title={intl.formatMessage({ defaultMessage: 'Metadata only' })}
          description={intl.formatMessage({
            defaultMessage: 'Process usage metadata without capturing or analyzing prompt content.',
          })}
          badge={intl.formatMessage({ defaultMessage: 'Privacy preserving' })}
          icon={<Shield className="h-5 w-5" />}
          onChange={() => setMode('rgpd')}
        />
        <ModeOption
          checked={mode === 'full'}
          title={intl.formatMessage({ defaultMessage: 'Content analysis' })}
          description={intl.formatMessage({
            defaultMessage: 'Classify prompt content and enable semantic analysis with encrypted raw storage.',
          })}
          badge={intl.formatMessage({ defaultMessage: 'Compliance approval required' })}
          icon={<Sparkles className="h-5 w-5" />}
          onChange={() => setMode('full')}
        />
      </fieldset>

      {mode === 'full' && (
        <div className="space-y-5 border-l-4 border-amber-500 bg-amber-500/5 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">{intl.formatMessage({ defaultMessage: 'Compliance evidence is required' })}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {intl.formatMessage({
                  defaultMessage:
                    'Content analysis begins only after all fields below are completed. Prompts may contain personal or sensitive data.',
                })}
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="processing-legal-basis">{intl.formatMessage({ defaultMessage: 'Legal basis' })}</Label>
              <Input
                id="processing-legal-basis"
                value={legalBasis}
                onChange={(event) => setLegalBasis(event.target.value)}
                placeholder={intl.formatMessage({ defaultMessage: 'e.g. Legitimate interests' })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="processing-dpia-ref">{intl.formatMessage({ defaultMessage: 'DPIA reference' })}</Label>
              <Input
                id="processing-dpia-ref"
                value={dpiaRef}
                onChange={(event) => setDpiaRef(event.target.value)}
                placeholder={intl.formatMessage({ defaultMessage: 'e.g. DPIA-2026-001' })}
                required
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-3 border p-3">
            <input
              type="checkbox"
              checked={cseInformed}
              onChange={(event) => setCseInformed(event.target.checked)}
              className="mt-1 h-4 w-4 accent-current"
            />
            <span>
              <span className="block text-sm font-bold">
                {intl.formatMessage({ defaultMessage: 'Employee representatives have been informed' })}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {intl.formatMessage({
                  defaultMessage: 'I confirm that the applicable employee representative body has been informed.',
                })}
              </span>
            </span>
          </label>
        </div>
      )}

      {mode === 'rgpd' && policy.data.mode === 'full' && (
        <div className="flex items-start gap-3 border border-amber-500/60 bg-amber-500/5 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p className="text-sm">
            {intl.formatMessage({
              defaultMessage:
                'Switching to metadata only stops new content capture and analysis. It does not delete prompts already stored.',
            })}
          </p>
        </div>
      )}

      <Separator />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {policy.data.updatedAt
            ? intl.formatMessage(
                { defaultMessage: 'Last updated {date}' },
                { date: intl.formatDate(new Date(policy.data.updatedAt), { dateStyle: 'medium', timeStyle: 'short' }) },
              )
            : intl.formatMessage({ defaultMessage: 'No organization-specific policy has been saved yet' })}
        </p>
        <Button type="submit" disabled={updatePolicy.isPending || unchanged || (mode === 'full' && !fullModeReady)}>
          {updatePolicy.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {intl.formatMessage({ defaultMessage: 'Save processing policy' })}
        </Button>
      </div>
    </form>
  );
}

function ModeOption({
  checked,
  title,
  description,
  badge,
  icon,
  onChange,
}: {
  checked: boolean;
  title: string;
  description: string;
  badge: string;
  icon: ReactNode;
  onChange: () => void;
}) {
  return (
    <label
      className="flex cursor-pointer items-start gap-4 border-2 p-4 transition-colors"
      style={{ borderColor: checked ? 'var(--brutalist-accent)' : 'var(--brutalist-border)' }}
    >
      <input type="radio" name="processing-mode" checked={checked} onChange={onChange} className="mt-1" />
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-bold">{title}</span>
          <span className="border px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            {badge}
          </span>
        </span>
        <span className="mt-1 block text-sm text-muted-foreground">{description}</span>
      </span>
      {checked && <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: 'var(--brutalist-accent)' }} />}
    </label>
  );
}

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return fallback;
}
