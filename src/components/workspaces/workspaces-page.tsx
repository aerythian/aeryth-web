import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { FolderKanban, Plus, ChevronRight, AlertTriangle } from 'lucide-react';
import { useWorkspaces, useCreateWorkspace } from '@/app/hooks/use-workspace';
import { workspaceService, type Workspace } from '@/app/api/workspace';
import { HierarchyBanner } from '@/components/organization/hierarchy-banner';
import { Card, Input } from '@/ui-elements';
import { grid, accentBtn, OK } from '@/ui-elements/brutalist';
import { useIntl } from 'react-intl';

export function WorkspacesPage() {
  const intl = useIntl();
  const navigate = useNavigate();
  const { data: workspaces, isLoading } = useWorkspaces();
  const create = useCreateWorkspace();
  const [name, setName] = useState('');

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const ws = await create.mutateAsync(trimmed);
    setName('');
    workspaceService.setCurrentWorkspaceId(ws.id);
    navigate(`/workspaces/${ws.id}`);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* HEADER */}
      <div>
        <div className="flex items-center gap-3">
          <FolderKanban className="h-7 w-7" style={{ color: 'var(--brutalist-accent)' }} />
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--brutalist-fg)' }}>
            {intl.formatMessage({ defaultMessage: 'Workspaces' })}
          </h1>
        </div>
        <p className="text-xs tracking-widest mt-2" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({ defaultMessage: 'A workspace is an isolated team inside your organization' })}
        </p>
      </div>

      {/* HIERARCHY */}
      <HierarchyBanner highlight="workspace" />

      {/* CREATE */}
      <Card>
        <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
          <Plus className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
          <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
            {intl.formatMessage({ defaultMessage: 'NEW WORKSPACE' })}
          </h2>
        </div>
        <form onSubmit={handleCreate} className="p-5 flex flex-col sm:flex-row gap-3 sm:items-end">
          <div className="flex-1">
            <Input
              label={intl.formatMessage({ defaultMessage: 'Name' })}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="acme-prod"
            />
          </div>
          <button
            type="submit"
            disabled={create.isPending}
            className="px-6 py-2 text-xs font-bold tracking-widest border-2 flex items-center justify-center gap-2 disabled:opacity-50"
            style={accentBtn}
          >
            <Plus className="h-4 w-4" />
            {create.isPending
              ? intl.formatMessage({ defaultMessage: 'CREATING...' })
              : intl.formatMessage({ defaultMessage: 'CREATE WORKSPACE ▸' })}
          </button>
        </form>
        {create.isError && (
          <div className="px-5 pb-5">
            <div
              className="px-3 py-2 text-xs font-bold tracking-widest border-2 flex items-start gap-2"
              style={{
                backgroundColor: 'var(--brutalist-grid)',
                borderColor: 'var(--status-danger)',
                color: 'var(--status-danger)',
              }}
            >
              <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              <span>{(create.error as Error).message.toUpperCase()}</span>
            </div>
          </div>
        )}
      </Card>

      {/* LIST */}
      <Card>
        <div className="p-5 border-b-2" style={grid}>
          <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
            {workspaces
              ? intl.formatMessage({ defaultMessage: 'YOUR WORKSPACES [ {count} ]' }, { count: workspaces.length })
              : intl.formatMessage({ defaultMessage: 'YOUR WORKSPACES' })}
          </h2>
        </div>

        {isLoading ? (
          <div className="p-5 space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ))}
          </div>
        ) : !workspaces || workspaces.length === 0 ? (
          <div className="p-12 text-center">
            <FolderKanban className="h-10 w-10 mx-auto mb-4" style={{ color: 'var(--brutalist-border)' }} />
            <p className="text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
              {intl.formatMessage({ defaultMessage: 'NO PROJECTS YET — CREATE ONE ABOVE TO START MONITORING' })}
            </p>
          </div>
        ) : (
          <div>
            {workspaces.map((ws, idx) => (
              <WorkspaceRow key={ws.id} ws={ws} striped={idx % 2 === 0} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function WorkspaceRow({ ws, striped }: { ws: Workspace; striped: boolean }) {
  const intl = useIntl();
  const connected = ws.status === 'connected';
  return (
    <Link
      to={`/workspaces/${ws.id}`}
      onClick={() => workspaceService.setCurrentWorkspaceId(ws.id)}
      className="flex items-center gap-4 px-5 py-4 border-b group transition-all hover:bg-[var(--brutalist-grid)]"
      style={{
        backgroundColor: striped ? 'var(--brutalist-grid)' : 'var(--brutalist-bg)',
        borderColor: 'var(--brutalist-border)',
      }}
    >
      <div
        className="h-10 w-10 border-2 flex items-center justify-center font-bold"
        style={{ borderColor: 'var(--brutalist-accent)', color: 'var(--brutalist-accent)' }}
      >
        ◆
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-sm truncate" style={{ color: 'var(--brutalist-fg)' }}>
          {ws.name}
        </div>
        <div className="text-9px tracking-widest mt-1 font-mono" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage(
            {
              defaultMessage:
                '{id} · {keys, plural, one {# KEY} other {# KEYS}} · {events, plural, one {# EVENT} other {# EVENTS}}',
            },
            { id: ws.id, keys: ws.keyCount, events: ws.eventCount },
          )}
        </div>
      </div>
      <div
        className="flex items-center gap-2 text-9px font-bold tracking-widest"
        style={{ color: connected ? OK : 'var(--brutalist-muted)' }}
      ></div>
      <ChevronRight
        className="h-5 w-5 transition-transform group-hover:translate-x-1"
        style={{ color: 'var(--brutalist-muted)' }}
      />
    </Link>
  );
}
