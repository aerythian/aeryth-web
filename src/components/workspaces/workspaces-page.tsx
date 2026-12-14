import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FolderKanban, Plus, ChevronRight, AlertTriangle } from 'lucide-react';
import { useIntl } from 'react-intl';
import { useUsersUsage } from '@/app/hooks/use-analytics';
import { useMembers, useWorkspaces, useCreateWorkspace } from '@/app/hooks/use-workspace';
import { workspaceService, type Workspace } from '@/app/api/workspace';
import { UsersUsagePanel } from '@/components/users/users-page';
import { Button, Card, Input, colors, surfaces } from '@/ui-elements';

const emptyWorkspaces: Workspace[] = [];

export function WorkspacesPage() {
  const intl = useIntl();
  const workspaces = useWorkspaces();
  const [params, setParams] = useSearchParams();
  const usersView = params.get('view') === 'users';

  return (
    <div className="mx-auto w-full max-w-[1536px] space-y-5">
      <header>
        <div className="flex items-center gap-3">
          <FolderKanban className="h-7 w-7 shrink-0" style={{ color: colors.accent }} aria-hidden="true" />
          <h1 className="m-0 border-0 p-0 text-3xl font-bold tracking-tight">
            {intl.formatMessage({ defaultMessage: 'Workspaces' })}
          </h1>
        </div>
        <p className="mt-2 text-sm" style={{ color: colors.muted }}>
          {intl.formatMessage({ defaultMessage: 'Manage teams and compare AI usage across their members.' })}
        </p>
      </header>

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label={intl.formatMessage({ defaultMessage: 'Workspace views' })}
      >
        <Button
          type="button"
          size="sm"
          aria-pressed={!usersView}
          variant={usersView ? 'ghost' : 'accent'}
          onClick={() => setParams({})}
        >
          {intl.formatMessage({ defaultMessage: 'Workspaces' })}
        </Button>
        <Button
          type="button"
          size="sm"
          aria-pressed={usersView}
          variant={usersView ? 'accent' : 'ghost'}
          onClick={() => setParams({ view: 'users' })}
        >
          {intl.formatMessage({ defaultMessage: 'Users' })}
        </Button>
      </div>

      {usersView ? (
        <UsersUsagePanel
          workspaces={workspaces.data ?? emptyWorkspaces}
          workspaceId={params.get('workspace') ?? ''}
          onWorkspaceChange={(workspace) => setParams(workspace ? { view: 'users', workspace } : { view: 'users' })}
        />
      ) : (
        <WorkspaceDirectory
          workspaces={workspaces.data ?? emptyWorkspaces}
          loading={workspaces.isLoading}
          failed={workspaces.isError}
          retry={() => void workspaces.refetch()}
        />
      )}
    </div>
  );
}

function WorkspaceDirectory({
  workspaces,
  loading,
  failed,
  retry,
}: {
  workspaces: Workspace[];
  loading: boolean;
  failed: boolean;
  retry: () => void;
}) {
  const intl = useIntl();
  const navigate = useNavigate();
  const create = useCreateWorkspace();
  const [name, setName] = useState('');
  const { data: members } = useMembers();
  const { data: users } = useUsersUsage();

  const activity = useMemo(() => {
    const byId = new Map<string, { people: number; calls: number; spend: number; shadow: number }>();
    const usageByPerson = new Map((users ?? []).map((user) => [user.userId, user]));
    for (const member of members ?? []) {
      if (!member.workspaceId) continue;
      const row = byId.get(member.workspaceId) ?? { people: 0, calls: 0, spend: 0, shadow: 0 };
      const usage = usageByPerson.get(member.id);
      row.people += 1;
      row.calls += usage?.eventCount ?? 0;
      row.spend += usage?.costUsd ?? 0;
      row.shadow += usage?.shadowCount ?? 0;
      byId.set(member.workspaceId, row);
    }
    return byId;
  }, [members, users]);

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    create.mutate(trimmed, {
      onSuccess: (workspace) => {
        workspaceService.setCurrentWorkspaceId(workspace.id);
        navigate('/workspaces/' + workspace.id);
      },
    });
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2.15fr)_minmax(0,1fr)]">
      <Card
        className="min-w-0"
        title={intl.formatMessage({ defaultMessage: 'YOUR WORKSPACES [ {count} ]' }, { count: workspaces.length })}
      >
        {loading ? (
          <div className="h-[200px] animate-pulse p-4" style={surfaces.panel} />
        ) : failed ? (
          <div className="space-y-3 p-4">
            <p role="alert" className="m-0 text-sm">
              {intl.formatMessage({ defaultMessage: 'Could not load workspaces' })}
            </p>
            <Button type="button" size="sm" variant="ghost" onClick={retry}>
              {intl.formatMessage({ defaultMessage: 'Retry' })}
            </Button>
          </div>
        ) : workspaces.length === 0 ? (
          <p className="m-0 p-4 text-sm">
            {intl.formatMessage({ defaultMessage: 'Create a workspace to start monitoring a team.' })}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[470px] [&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2">
              <thead>
                <tr>
                  <th scope="col">{intl.formatMessage({ defaultMessage: 'Workspace' })}</th>
                  <th scope="col" className="text-right">
                    {intl.formatMessage({ defaultMessage: 'Members' })}
                  </th>
                  <th scope="col" className="text-right">
                    {intl.formatMessage({ defaultMessage: 'Events' })}
                  </th>
                  <th scope="col" className="text-right">
                    {intl.formatMessage({ defaultMessage: 'Cost' })}
                  </th>
                  <th scope="col" className="text-right">
                    {intl.formatMessage({ defaultMessage: 'Off-channel' })}
                  </th>
                </tr>
              </thead>
              <tbody>
                {workspaces.map((workspace) => {
                  const row = activity.get(workspace.id);
                  return (
                    <tr key={workspace.id}>
                      <td>
                        <Link
                          to={'/workspaces/' + workspace.id}
                          onClick={() => workspaceService.setCurrentWorkspaceId(workspace.id)}
                          className="inline-flex items-center gap-2 font-bold"
                          style={{ color: colors.fg }}
                        >
                          <ChevronRight
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: colors.accent }}
                            aria-hidden="true"
                          />
                          {workspace.name}
                        </Link>
                      </td>
                      <td className="text-right font-mono">
                        {members ? (
                          <Link
                            to={'/workspaces?view=users&workspace=' + workspace.id}
                            aria-label={intl.formatMessage(
                              { defaultMessage: 'View users in {workspace}' },
                              { workspace: workspace.name },
                            )}
                            style={{ color: colors.accent }}
                          >
                            {intl.formatNumber(row?.people ?? 0)}
                          </Link>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="text-right font-mono">
                        {users && members ? intl.formatNumber(row?.calls ?? 0) : '—'}
                      </td>
                      <td className="text-right font-mono">
                        {users && members
                          ? intl.formatNumber(row?.spend ?? 0, { style: 'currency', currency: 'USD' })
                          : '—'}
                      </td>
                      <td className="text-right font-mono">
                        {users && members ? intl.formatNumber(row?.shadow ?? 0) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="min-w-0" title={intl.formatMessage({ defaultMessage: 'NEW WORKSPACE' })}>
        <form onSubmit={handleCreate} className="space-y-3 p-4">
          <Input
            id="workspace-name"
            label={intl.formatMessage({ defaultMessage: 'Name' })}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            placeholder="acme-prod"
          />
          {create.isError && (
            <p role="alert" className="m-0 flex items-start gap-2 break-words text-xs">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {create.error.message}
            </p>
          )}
          <Button type="submit" disabled={create.isPending}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {create.isPending
              ? intl.formatMessage({ defaultMessage: 'CREATING...' })
              : intl.formatMessage({ defaultMessage: 'CREATE WORKSPACE ▸' })}
          </Button>
        </form>
      </Card>
    </div>
  );
}
