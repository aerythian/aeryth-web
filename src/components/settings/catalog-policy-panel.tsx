import { useMemo, useState } from 'react';
import { AlertTriangle, Boxes, Check, Loader2, Search, Server, X } from 'lucide-react';
import { useIntl } from 'react-intl';
import type { CatalogModel, CatalogProvider } from '@/app/api/catalog';
import { ApiError } from '@/app/api/client';
import {
  useCatalogModels,
  useCatalogProviders,
  useUpdateModelApproval,
  useUpdateProviderApproval,
} from '@/app/hooks/use-catalog';
import { Button, useToast } from '@/ui-elements';
import { DANGER, field, grid, OK } from '@/ui-elements/brutalist';

export function CatalogPolicyPanel() {
  const intl = useIntl();
  const toast = useToast();
  const providers = useCatalogProviders();
  const models = useCatalogModels();
  const updateProvider = useUpdateProviderApproval();
  const updateModel = useUpdateModelApproval();
  const [modelQuery, setModelQuery] = useState('');

  const visibleModels = useMemo(() => {
    const query = modelQuery.trim().toLowerCase();
    if (!query) return models.data ?? [];
    return (models.data ?? []).filter(
      (model) => model.name.toLowerCase().includes(query) || model.providerId?.toLowerCase().includes(query),
    );
  }, [modelQuery, models.data]);

  const providerById = useMemo(
    () => new Map((providers.data ?? []).map((provider) => [provider.providerId, provider])),
    [providers.data],
  );

  if (providers.isPending || models.isPending) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 p-6">
        <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--brutalist-accent)' }} />
        <span className="text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({ defaultMessage: 'Loading AI governance policy…' })}
        </span>
      </div>
    );
  }

  if (providers.isError || models.isError) {
    const error = providers.error ?? models.error;
    return (
      <div className="p-5">
        <div className="border-2 p-5" style={{ borderColor: DANGER, color: DANGER }}>
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-bold tracking-widest">
                {intl.formatMessage({ defaultMessage: 'The AI governance policy could not be loaded' })}
              </p>
              <p className="mt-2 break-words text-9px tracking-widest">
                {errorMessage(error, intl.formatMessage({ defaultMessage: 'Unexpected error' })).toUpperCase()}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="mt-5"
            onClick={() => {
              void providers.refetch();
              void models.refetch();
            }}
          >
            {intl.formatMessage({ defaultMessage: 'Try again' })}
          </Button>
        </div>
      </div>
    );
  }

  const toggleProvider = async (provider: CatalogProvider) => {
    try {
      await updateProvider.mutateAsync({ id: provider.id, approved: !provider.approved });
      toast.success(
        provider.approved
          ? intl.formatMessage({ defaultMessage: '{provider} marked unapproved' }, { provider: provider.displayName })
          : intl.formatMessage({ defaultMessage: '{provider} approved' }, { provider: provider.displayName }),
      );
    } catch (error) {
      toast.error(intl.formatMessage({ defaultMessage: 'Provider policy was not updated' }), {
        description: errorMessage(error, intl.formatMessage({ defaultMessage: 'Unexpected error' })),
      });
    }
  };

  const toggleModel = async (model: CatalogModel) => {
    try {
      await updateModel.mutateAsync({ id: model.id, approved: !model.approved });
      toast.success(
        model.approved
          ? intl.formatMessage({ defaultMessage: '{model} marked unapproved' }, { model: model.name })
          : intl.formatMessage({ defaultMessage: '{model} approved' }, { model: model.name }),
      );
    } catch (error) {
      toast.error(intl.formatMessage({ defaultMessage: 'Model policy was not updated' }), {
        description: errorMessage(error, intl.formatMessage({ defaultMessage: 'Unexpected error' })),
      });
    }
  };

  const approvedProviders = providers.data.filter((provider) => provider.approved).length;
  const approvedModels = models.data.filter((model) => model.approved).length;

  return (
    <div>
      <dl className="grid grid-cols-2 gap-px border-b-2 sm:grid-cols-4" style={grid}>
        <PolicyMetric
          label={intl.formatMessage({ defaultMessage: 'Providers' })}
          value={String(providers.data.length)}
        />
        <PolicyMetric
          label={intl.formatMessage({ defaultMessage: 'Approved providers' })}
          value={String(approvedProviders)}
          accent
        />
        <PolicyMetric label={intl.formatMessage({ defaultMessage: 'Models' })} value={String(models.data.length)} />
        <PolicyMetric
          label={intl.formatMessage({ defaultMessage: 'Approved models' })}
          value={String(approvedModels)}
          accent
        />
      </dl>

      <section className="p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4" style={{ color: 'var(--brutalist-accent)' }} />
              <h3 className="text-xs font-bold tracking-widest">
                {intl.formatMessage({ defaultMessage: 'Provider approval' })}
              </h3>
            </div>
            <p className="mt-2 text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
              {intl.formatMessage({
                defaultMessage:
                  'Approval changes classification and risk reporting for new traffic. It does not block network access.',
              })}
            </p>
          </div>
          <PolicyLegend />
        </div>

        <div className="grid grid-cols-1 gap-px border-2 md:grid-cols-2" style={grid}>
          {providers.data.map((provider) => (
            <ProviderRow
              key={provider.id}
              provider={provider}
              pending={updateProvider.isPending && updateProvider.variables?.id === provider.id}
              onToggle={() => void toggleProvider(provider)}
            />
          ))}
        </div>
      </section>

      <section className="border-t-2 p-5 sm:p-6" style={{ borderColor: 'var(--brutalist-border)' }}>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2">
              <Boxes className="h-4 w-4" style={{ color: 'var(--brutalist-accent)' }} />
              <h3 className="text-xs font-bold tracking-widest">
                {intl.formatMessage({ defaultMessage: 'Model exceptions' })}
              </h3>
            </div>
            <p className="mt-2 text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
              {intl.formatMessage({
                defaultMessage:
                  'Model policy refines an approved provider. An unapproved provider always takes precedence over its models.',
              })}
            </p>
          </div>
          <label className="relative block w-full sm:w-72">
            <span className="sr-only">{intl.formatMessage({ defaultMessage: 'Search models' })}</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--brutalist-muted)' }}
            />
            <input
              value={modelQuery}
              onChange={(event) => setModelQuery(event.target.value)}
              placeholder={intl.formatMessage({ defaultMessage: 'Search models or providers' })}
              className="h-10 w-full border-2 pl-10 pr-3 text-xs outline-none focus:border-[var(--brutalist-accent)]"
              style={field}
            />
          </label>
        </div>

        {models.data.length === 0 ? (
          <EmptyModels />
        ) : visibleModels.length === 0 ? (
          <div className="border-2 p-8 text-center text-9px font-bold tracking-widest" style={grid}>
            {intl.formatMessage({ defaultMessage: 'No models match this search' })}
          </div>
        ) : (
          <div className="max-h-[32rem] overflow-y-auto border-2" style={{ borderColor: 'var(--brutalist-border)' }}>
            {visibleModels.map((model, index) => (
              <ModelRow
                key={model.id}
                model={model}
                provider={model.providerId ? providerById.get(model.providerId) : undefined}
                pending={updateModel.isPending && updateModel.variables?.id === model.id}
                last={index === visibleModels.length - 1}
                onToggle={() => void toggleModel(model)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ProviderRow({
  provider,
  pending,
  onToggle,
}: {
  provider: CatalogProvider;
  pending: boolean;
  onToggle: () => void;
}) {
  const intl = useIntl();
  return (
    <article
      data-provider-id={provider.providerId}
      className="flex min-w-0 items-center justify-between gap-4 p-4"
      style={{ background: 'var(--brutalist-bg)' }}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="truncate text-xs font-bold tracking-widest">{provider.displayName}</h4>
          <SourceTag inherited={provider.inherited} />
        </div>
        <p className="mt-2 truncate text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
          {provider.kind === 'api'
            ? intl.formatMessage({ defaultMessage: 'API provider' })
            : intl.formatMessage({ defaultMessage: 'Web application' })}
          {' · '}
          {provider.hosts[0] ?? provider.providerId}
        </p>
      </div>
      <ApprovalButton approved={provider.approved} pending={pending} onClick={onToggle} />
    </article>
  );
}

function ModelRow({
  model,
  provider,
  pending,
  last,
  onToggle,
}: {
  model: CatalogModel;
  provider?: CatalogProvider;
  pending: boolean;
  last: boolean;
  onToggle: () => void;
}) {
  const intl = useIntl();
  return (
    <article
      data-model-id={model.id}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_10rem_auto]"
      style={{ borderBottom: last ? undefined : '1px solid var(--brutalist-border)' }}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="truncate text-xs font-bold tracking-widest">{model.name}</h4>
          <SourceTag inherited={model.inherited} />
        </div>
        {provider && !provider.approved && (
          <p className="mt-1 text-9px font-bold tracking-widest" style={{ color: DANGER }}>
            {intl.formatMessage({ defaultMessage: 'Provider policy takes precedence' })}
          </p>
        )}
      </div>
      <span
        className="hidden truncate text-9px font-bold tracking-widest sm:block"
        style={{ color: 'var(--brutalist-muted)' }}
      >
        {model.providerId ?? intl.formatMessage({ defaultMessage: 'All providers' })}
      </span>
      <ApprovalButton approved={model.approved} pending={pending} onClick={onToggle} />
    </article>
  );
}

function ApprovalButton({ approved, pending, onClick }: { approved: boolean; pending: boolean; onClick: () => void }) {
  const intl = useIntl();
  const color = approved ? OK : DANGER;
  return (
    <button
      type="button"
      aria-pressed={approved}
      disabled={pending}
      onClick={onClick}
      className="flex h-9 shrink-0 items-center gap-2 border-2 px-3 text-9px font-bold tracking-widest disabled:cursor-wait disabled:opacity-60"
      style={{ borderColor: color, color, background: 'var(--brutalist-bg)' }}
    >
      {pending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : approved ? (
        <Check className="h-3.5 w-3.5" />
      ) : (
        <X className="h-3.5 w-3.5" />
      )}
      {approved
        ? intl.formatMessage({ defaultMessage: 'Approved' })
        : intl.formatMessage({ defaultMessage: 'Unapproved' })}
    </button>
  );
}

function SourceTag({ inherited }: { inherited: boolean }) {
  const intl = useIntl();
  return (
    <span
      className="border px-1.5 py-0.5 text-[8px] font-bold tracking-widest"
      style={{ color: 'var(--brutalist-muted)' }}
    >
      {inherited
        ? intl.formatMessage({ defaultMessage: 'Default' })
        : intl.formatMessage({ defaultMessage: 'Org policy' })}
    </span>
  );
}

function PolicyMetric({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="p-4" style={{ background: 'var(--brutalist-bg)' }}>
      <dt className="text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
        {label}
      </dt>
      <dd className="mt-2 text-xl font-bold" style={{ color: accent ? 'var(--brutalist-accent)' : undefined }}>
        {value}
      </dd>
    </div>
  );
}

function PolicyLegend() {
  const intl = useIntl();
  return (
    <div className="flex items-center gap-4 text-9px font-bold tracking-widest">
      <span className="flex items-center gap-1.5" style={{ color: OK }}>
        <Check className="h-3 w-3" /> {intl.formatMessage({ defaultMessage: 'Approved' })}
      </span>
      <span className="flex items-center gap-1.5" style={{ color: DANGER }}>
        <X className="h-3 w-3" /> {intl.formatMessage({ defaultMessage: 'Unapproved' })}
      </span>
    </div>
  );
}

function EmptyModels() {
  const intl = useIntl();
  return (
    <div className="border-2 p-8 text-center" style={grid}>
      <Boxes className="mx-auto h-5 w-5" style={{ color: 'var(--brutalist-muted)' }} />
      <p className="mt-3 text-9px font-bold tracking-widest">
        {intl.formatMessage({ defaultMessage: 'No models are registered in the shared catalog' })}
      </p>
      <p className="mt-2 text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
        {intl.formatMessage({
          defaultMessage: 'Provider policy still applies to every model used through that provider.',
        })}
      </p>
    </div>
  );
}

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return fallback;
}
