import { FormEvent, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Users,
  Plus,
  Trash2,
  AlertTriangle,
  ArrowUpRight,
  Crown,
  FolderKanban,
  UserPlus,
  Copy,
} from 'lucide-react';
import {
  useAccount,
  useMembers,
  useWorkspaces,
  useCreateWorkspace,
  useDeleteWorkspace,
  useInviteMember,
  useRemoveMember,
  useSetMemberRole,
  useMoveMember,
} from '@/app/hooks/use-workspace';
import { useAnalyticsSummary } from '@/app/hooks/use-analytics';
import { HierarchyBanner } from '@/components/organization/hierarchy-banner';
import { type Member, type MemberInvitation, type MemberRole, type Workspace } from '@/app/api/workspace';
import { PLAN_QUOTAS } from '@/core/plans';
import { Card, Input } from '@/ui-elements';
import { grid, field, accentBtn, DANGER, OK } from '@/ui-elements/brutalist';
import { useIntl, type IntlShape } from 'react-intl';

const ASSIGNABLE_ROLES: MemberRole[] = ['admin', 'member', 'dpo'];
type Tab = 'members' | 'teams';

function roleLabel(intl: IntlShape, role: MemberRole): string {
  if (role === 'admin') return intl.formatMessage({ defaultMessage: 'ADMIN' });
  if (role === 'member') return intl.formatMessage({ defaultMessage: 'MEMBER' });
  if (role === 'owner') return intl.formatMessage({ defaultMessage: 'OWNER' });
  return 'DPO';
}

export function OrganizationPage() {
  const intl = useIntl();
  const { data: account, isLoading: accLoading } = useAccount();
  const { data: members } = useMembers();
  const { data: workspaces } = useWorkspaces();
  const { data: summary } = useAnalyticsSummary();

  const [tab, setTab] = useState<Tab>('members');

  const plan = account?.plan ?? 'free';
  const quota = PLAN_QUOTAS[plan];
  const memberCount = members?.length ?? 0;
  const tokensUsed = summary?.totalTokens ?? 0;
  const tokenPct = quota.quotaTokensMonth ? Math.min(100, (tokensUsed / quota.quotaTokensMonth) * 100) : 0;
  const usersOverLimit = quota.quotaUsers !== null && memberCount > quota.quotaUsers;
  const planFeatures =
    plan === 'free'
      ? intl.formatMessage({ defaultMessage: 'Visibility only' })
      : plan === 'starter'
        ? intl.formatMessage({ defaultMessage: '+ Optimization, alerts, export' })
        : plan === 'business'
          ? intl.formatMessage({ defaultMessage: '+ Shadow AI, team attribution, chargeback' })
          : intl.formatMessage({ defaultMessage: '+ DPO console, personal/professional RAG, kill switch' });
  const formatTokens = (value: number | null) =>
    value === null
      ? intl.formatMessage({ defaultMessage: 'Unlimited' })
      : intl.formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 });

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* HEADER */}
      <div>
        <div className="flex items-center gap-3">
          <Building2 className="h-7 w-7" style={{ color: 'var(--brutalist-accent)' }} />
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--brutalist-fg)' }}>
            {intl.formatMessage({ defaultMessage: 'Organization' })}
          </h1>
        </div>
        <p className="text-xs tracking-widest mt-2" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({
            defaultMessage: 'Your billing account — manage members & teams. Plan & quota are shared across all teams.',
          })}
        </p>
      </div>

      <HierarchyBanner highlight="organization" />

      {/* PLAN + QUOTA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
            <Crown className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
            <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
              {intl.formatMessage({ defaultMessage: 'CURRENT PLAN' })}
            </h2>
          </div>
          <div className="p-5 space-y-3">
            {accLoading ? (
              <div className="h-10 animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ) : (
              <>
                <div
                  className="text-3xl font-bold tracking-tight uppercase"
                  style={{ color: 'var(--brutalist-accent)' }}
                >
                  {plan}
                </div>
                <p className="text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
                  {planFeatures.toUpperCase()}
                </p>
                <Link
                  to="/pricing"
                  className="mt-2 w-full py-2 text-xs font-bold tracking-widest border-2 flex items-center justify-center gap-2"
                  style={accentBtn}
                >
                  <ArrowUpRight className="h-4 w-4" />
                  {plan === 'enterprise'
                    ? intl.formatMessage({ defaultMessage: 'MANAGE PLAN' })
                    : intl.formatMessage({ defaultMessage: 'UPGRADE PLAN' })}
                </Link>
              </>
            )}
          </div>
        </Card>

        <QuotaCard
          title={intl.formatMessage({ defaultMessage: 'USERS' })}
          value={`${memberCount}${quota.quotaUsers !== null ? ` / ${quota.quotaUsers}` : ''}`}
          sub={
            quota.quotaUsers === null
              ? intl.formatMessage({ defaultMessage: 'SEAT-BASED' })
              : intl.formatMessage({ defaultMessage: 'ACROSS ALL TEAMS' })
          }
          pct={quota.quotaUsers ? Math.min(100, (memberCount / quota.quotaUsers) * 100) : 0}
          over={usersOverLimit}
        />

        <QuotaCard
          title={intl.formatMessage({ defaultMessage: 'TOKENS / MONTH' })}
          value={`${formatTokens(tokensUsed)}${quota.quotaTokensMonth !== null ? ` / ${formatTokens(quota.quotaTokensMonth)}` : ''}`}
          sub={intl.formatMessage(
            { defaultMessage: 'RETENTION {days, plural, one {# DAY} other {# DAYS}}' },
            { days: quota.retentionDays ?? 0 },
          )}
          pct={tokenPct}
          over={false}
        />
      </div>

      {usersOverLimit && (
        <div
          className="border-2 p-4 flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: DANGER, backgroundColor: 'var(--brutalist-grid)' }}
        >
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest" style={{ color: DANGER }}>
            <AlertTriangle className="h-4 w-4" />
            {intl.formatMessage({ defaultMessage: 'USER LIMIT REACHED — UPGRADE TO ADD SEATS.' })}
          </div>
          <Link to="/pricing" className="px-4 py-2 text-9px font-bold tracking-widest border-2" style={accentBtn}>
            {intl.formatMessage({ defaultMessage: 'UPGRADE ▸' })}
          </Link>
        </div>
      )}

      {/* TABS */}
      <div className="flex gap-0 border-b-2" style={{ borderColor: 'var(--brutalist-border)' }}>
        {(
          [
            {
              id: 'members',
              label: intl.formatMessage({ defaultMessage: 'MEMBERS' }),
              icon: Users,
              count: memberCount,
            },
            {
              id: 'teams',
              label: intl.formatMessage({ defaultMessage: 'TEAMS' }),
              icon: FolderKanban,
              count: workspaces?.length ?? 0,
            },
          ] as const
        ).map((t) => {
          const active = tab === t.id;
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="px-5 py-3 text-xs font-bold tracking-widest border-2 border-b-0 -mb-0.5 flex items-center gap-2"
              style={{
                backgroundColor: active ? 'var(--brutalist-accent)' : 'var(--brutalist-bg)',
                borderColor: active ? 'var(--brutalist-accent)' : 'var(--brutalist-border)',
                color: active ? 'var(--brutalist-bg)' : 'var(--brutalist-muted)',
              }}
            >
              <Icon className="h-4 w-4" />
              {t.label} [ {t.count} ]
            </button>
          );
        })}
      </div>

      {tab === 'members' ? (
        <MembersTab
          members={members ?? []}
          workspaces={workspaces ?? []}
          quotaReached={usersOverLimit || (quota.quotaUsers !== null && memberCount >= quota.quotaUsers)}
        />
      ) : (
        <TeamsTab members={members ?? []} workspaces={workspaces ?? []} />
      )}
    </div>
  );
}

/* ============================ MEMBERS TAB ============================ */

function MembersTab({
  members,
  workspaces,
  quotaReached,
}: {
  members: Member[];
  workspaces: Workspace[];
  quotaReached: boolean;
}) {
  const intl = useIntl();
  const invite = useInviteMember();
  const removeMember = useRemoveMember();
  const setRole = useSetMemberRole();
  const moveMember = useMoveMember();

  const [email, setEmail] = useState('');
  const [role, setRole_] = useState<MemberRole>('member');
  const [invitation, setInvitation] = useState<MemberInvitation | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || quotaReached) return;
    const createdInvitation = await invite.mutateAsync({ email: email.trim(), role });
    setInvitation(createdInvitation);
    setEmail('');
    setRole_('member');
  };

  return (
    <div className="space-y-6">
      {/* ADD MEMBER (org-level) */}
      <Card>
        <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
          <UserPlus className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
          <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
            {intl.formatMessage({ defaultMessage: 'ADD MEMBER TO ORGANIZATION' })}
          </h2>
        </div>
        <form onSubmit={handleAdd} className="p-5 flex flex-col sm:flex-row gap-3 sm:items-end">
          <div className="flex-1">
            <Input
              label={intl.formatMessage({ defaultMessage: 'Email' })}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="dev@acme.com"
            />
          </div>
          <div className="space-y-2 sm:w-44">
            <label className="block text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
              {intl.formatMessage({ defaultMessage: 'Role' })}
            </label>
            <select
              value={role}
              onChange={(e) => setRole_(e.target.value as MemberRole)}
              className="w-full px-3 py-2 border-2 focus:outline-none"
              style={field}
            >
              {ASSIGNABLE_ROLES.map((r) => (
                <option key={r} value={r}>
                  {roleLabel(intl, r)}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={invite.isPending || quotaReached}
            title={
              quotaReached
                ? intl.formatMessage({ defaultMessage: 'User limit reached — upgrade to add seats' })
                : undefined
            }
            className="px-6 py-2 text-xs font-bold tracking-widest border-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            style={accentBtn}
          >
            <Plus className="h-4 w-4" />
            {invite.isPending
              ? intl.formatMessage({ defaultMessage: 'ADDING...' })
              : intl.formatMessage({ defaultMessage: 'ADD MEMBER ▸' })}
          </button>
        </form>
        {quotaReached && (
          <div className="px-5 pb-5">
            <ErrorLine
              message={intl.formatMessage({
                defaultMessage: 'User limit reached for this plan — upgrade to add more seats',
              })}
            />
          </div>
        )}
        {invite.isError && (
          <div className="px-5 pb-5">
            <ErrorLine message={(invite.error as Error).message} />
          </div>
        )}
        {invitation && <InvitationLink invitation={invitation} />}
        <p className="px-5 pb-5 text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({
            defaultMessage: 'Invitations are pending until accepted. Accepted members start with no team.',
          })}
        </p>
      </Card>

      {/* DIRECTORY */}
      <Card>
        <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
          <Users className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
          <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
            {intl.formatMessage({ defaultMessage: 'DIRECTORY [ {count} ]' }, { count: members.length })}
          </h2>
        </div>
        {members.length === 0 ? (
          <div
            className="p-10 text-center text-xs font-bold tracking-widest"
            style={{ color: 'var(--brutalist-muted)' }}
          >
            {intl.formatMessage({ defaultMessage: 'NO MEMBERS YET' })}
          </div>
        ) : (
          <MemberTable
            members={members}
            allTeams={workspaces}
            onRole={(id, r) => setRole.mutate({ id, role: r })}
            onMove={(id, wsId) => moveMember.mutate({ id, workspaceId: wsId })}
            onRemove={(id) => removeMember.mutate(id)}
          />
        )}
      </Card>
    </div>
  );
}

function InvitationLink({ invitation }: { invitation: MemberInvitation }) {
  const intl = useIntl();
  const [copied, setCopied] = useState(false);
  const invitationUrl = `${window.location.origin}/accept-invitation?token=${encodeURIComponent(invitation.acceptanceToken)}`;

  const copy = async () => {
    await navigator.clipboard.writeText(invitationUrl);
    setCopied(true);
  };

  return (
    <div
      className="mx-5 mb-5 border-2 p-4 space-y-3"
      style={{ borderColor: 'var(--brutalist-accent)', backgroundColor: 'var(--brutalist-grid)' }}
    >
      <p className="text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
        {intl.formatMessage(
          { defaultMessage: 'INVITATION READY FOR {email}' },
          { email: invitation.email.toUpperCase() },
        )}
      </p>
      <p className="text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
        {intl.formatMessage(
          { defaultMessage: 'Share this one-time link through an approved channel. EXPIRES {expires}.' },
          { expires: intl.formatDate(invitation.expiresAt, { dateStyle: 'medium', timeStyle: 'short' }) },
        )}
      </p>
      <div className="flex gap-2">
        <input
          value={invitationUrl}
          readOnly
          aria-label={intl.formatMessage({ defaultMessage: 'Invitation link' })}
          className="min-w-0 flex-1 px-3 py-2 border-2 text-xs font-mono focus:outline-none"
          style={field}
        />
        <button
          type="button"
          onClick={() => void copy()}
          className="shrink-0 px-3 py-2 border-2"
          style={accentBtn}
          title={intl.formatMessage({ defaultMessage: 'Copy invitation link' })}
          aria-label={intl.formatMessage({ defaultMessage: 'Copy invitation link' })}
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>
      {copied && (
        <p className="text-9px font-bold tracking-widest" style={{ color: OK }}>
          {intl.formatMessage({ defaultMessage: 'INVITATION LINK COPIED' })}
        </p>
      )}
    </div>
  );
}

/* ============================= TEAMS TAB ============================= */

function TeamsTab({ members, workspaces }: { members: Member[]; workspaces: Workspace[] }) {
  const intl = useIntl();
  const createWorkspace = useCreateWorkspace();
  const deleteWorkspace = useDeleteWorkspace();
  const moveMember = useMoveMember();
  const setRole = useSetMemberRole();
  const removeMember = useRemoveMember();

  const [teamName, setTeamName] = useState('');

  const byTeam = useMemo(() => {
    const map = new Map<string, Member[]>();
    for (const m of members) if (m.workspaceId) map.set(m.workspaceId, [...(map.get(m.workspaceId) ?? []), m]);
    return map;
  }, [members]);

  const handleCreateTeam = async (e: FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) return;
    await createWorkspace.mutateAsync(teamName.trim());
    setTeamName('');
  };

  return (
    <div className="space-y-6">
      {/* CREATE TEAM */}
      <Card>
        <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
          <Plus className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
          <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
            {intl.formatMessage({ defaultMessage: 'NEW TEAM' })}
          </h2>
        </div>
        <form onSubmit={handleCreateTeam} className="p-5 flex flex-col sm:flex-row gap-3 sm:items-end">
          <div className="flex-1">
            <Input
              label={intl.formatMessage({ defaultMessage: 'Team name' })}
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              required
              placeholder={intl.formatMessage({ defaultMessage: 'Data / Engineering / Finance…' })}
            />
          </div>
          <button
            type="submit"
            disabled={createWorkspace.isPending}
            className="px-6 py-2 text-xs font-bold tracking-widest border-2 flex items-center justify-center gap-2 disabled:opacity-50"
            style={accentBtn}
          >
            <Plus className="h-4 w-4" />
            {createWorkspace.isPending
              ? intl.formatMessage({ defaultMessage: 'CREATING...' })
              : intl.formatMessage({ defaultMessage: 'CREATE TEAM ▸' })}
          </button>
        </form>
      </Card>

      {workspaces.length === 0 ? (
        <Card className="p-10 text-center">
          <FolderKanban className="h-8 w-8 mx-auto mb-3" style={{ color: 'var(--brutalist-border)' }} />
          <p className="text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
            {intl.formatMessage({ defaultMessage: 'NO TEAMS YET — CREATE ONE ABOVE' })}
          </p>
        </Card>
      ) : (
        workspaces.map((ws) => (
          <TeamCard
            key={ws.id}
            team={ws}
            members={byTeam.get(ws.id) ?? []}
            // candidates = members not already in this team (incl. no-team + other teams)
            candidates={members.filter((m) => m.workspaceId !== ws.id && m.role !== 'owner')}
            onAssign={(id) => moveMember.mutate({ id, workspaceId: ws.id })}
            onUnassign={(id) => moveMember.mutate({ id, workspaceId: null })}
            onRole={(id, r) => setRole.mutate({ id, role: r })}
            onRemove={(id) => removeMember.mutate(id)}
            onDeleteTeam={() => {
              const n = (byTeam.get(ws.id) ?? []).length;
              const warn =
                n > 0
                  ? `\n\n${intl.formatMessage(
                      {
                        defaultMessage:
                          '{count, plural, one {# member} other {# members}} and all ingestion keys of this team will be deleted.',
                      },
                      { count: n },
                    )}`
                  : '';
              if (
                window.confirm(
                  `${intl.formatMessage({ defaultMessage: 'Delete team "{name}"?' }, { name: ws.name })}${warn}\n\n${intl.formatMessage({ defaultMessage: 'This cannot be undone.' })}`,
                )
              )
                deleteWorkspace.mutate(ws.id);
            }}
            deleteError={
              deleteWorkspace.variables === ws.id && deleteWorkspace.isError
                ? (deleteWorkspace.error as Error).message
                : null
            }
            deleting={deleteWorkspace.isPending && deleteWorkspace.variables === ws.id}
          />
        ))
      )}
    </div>
  );
}

function TeamCard({
  team,
  members,
  candidates,
  onAssign,
  onUnassign,
  onRole,
  onRemove,
  onDeleteTeam,
  deleteError,
  deleting,
}: {
  team: Workspace;
  members: Member[];
  candidates: Member[];
  onAssign: (id: string) => void;
  onUnassign: (id: string) => void;
  onRole: (id: string, role: MemberRole) => void;
  onRemove: (id: string) => void;
  onDeleteTeam: () => void;
  deleteError: string | null;
  deleting: boolean;
}) {
  const intl = useIntl();
  const [pick, setPick] = useState('');

  const assign = (e: FormEvent) => {
    e.preventDefault();
    if (!pick) return;
    onAssign(pick);
    setPick('');
  };

  return (
    <Card>
      <div className="p-4 border-b-2 flex items-center justify-between gap-2" style={grid}>
        <div className="flex items-center gap-2">
          <div
            className="h-7 w-7 border-2 flex items-center justify-center font-bold text-xs"
            style={{ borderColor: 'var(--brutalist-accent)', color: 'var(--brutalist-accent)' }}
          >
            ◆
          </div>
          <h3 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
            {team.name.toUpperCase()} <span style={{ color: 'var(--brutalist-muted)' }}>[ {members.length} ]</span>
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to={`/workspaces/${team.id}`}
            className="text-9px font-bold tracking-widest"
            style={{ color: 'var(--brutalist-accent)', borderBottom: 'none', backgroundColor: 'transparent' }}
          >
            {intl.formatMessage({ defaultMessage: 'CONNECT DEVICES ▸' })}
          </Link>
          <button
            onClick={onDeleteTeam}
            disabled={deleting}
            title={intl.formatMessage({ defaultMessage: 'Delete team' })}
            className="inline-flex items-center gap-1 px-2 py-1 border text-9px font-bold tracking-widest disabled:opacity-50"
            style={{ borderColor: DANGER, color: DANGER, backgroundColor: 'transparent' }}
          >
            <Trash2 className="h-3 w-3" />
            {deleting ? '...' : intl.formatMessage({ defaultMessage: 'DELETE TEAM' })}
          </button>
        </div>
      </div>

      {deleteError && (
        <div
          className="px-4 py-2 text-9px font-bold tracking-widest border-b flex items-center gap-2"
          style={{ backgroundColor: 'var(--brutalist-grid)', borderColor: DANGER, color: DANGER }}
        >
          <AlertTriangle className="h-3 w-3 shrink-0" />
          {deleteError.toUpperCase()}
        </div>
      )}

      {/* ASSIGN EXISTING MEMBER */}
      <form
        onSubmit={assign}
        className="p-4 flex flex-col sm:flex-row gap-2 sm:items-center border-b"
        style={{ borderColor: 'var(--brutalist-border)' }}
      >
        <span className="text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({ defaultMessage: 'ADD EXISTING MEMBER' })}
        </span>
        <select
          value={pick}
          onChange={(e) => setPick(e.target.value)}
          className="flex-1 px-3 py-2 border-2 focus:outline-none text-sm"
          style={field}
        >
          <option value="">{intl.formatMessage({ defaultMessage: '— select a member —' })}</option>
          {candidates.map((m) => (
            <option key={m.id} value={m.id}>
              {m.email}
              {m.workspaceId
                ? intl.formatMessage({ defaultMessage: ' (reassign)' })
                : intl.formatMessage({ defaultMessage: ' (no team)' })}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={!pick}
          className="px-4 py-2 text-9px font-bold tracking-widest border-2 flex items-center gap-1 disabled:opacity-50"
          style={accentBtn}
        >
          <Plus className="h-3 w-3" />
          {intl.formatMessage({ defaultMessage: 'ASSIGN' })}
        </button>
      </form>

      {members.length === 0 ? (
        <div className="p-6 text-center text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({ defaultMessage: 'NO MEMBERS IN THIS TEAM YET' })}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--brutalist-grid)' }}>
                {[
                  intl.formatMessage({ defaultMessage: 'Email' }),
                  intl.formatMessage({ defaultMessage: 'Role' }),
                  '',
                ].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '0.6rem 1rem',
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
              {members.map((m, idx) => {
                const cell: React.CSSProperties = {
                  padding: '0.6rem 1rem',
                  fontSize: '13px',
                  color: 'var(--brutalist-fg)',
                  borderBottom: '1px solid var(--brutalist-border)',
                };
                return (
                  <tr
                    key={m.id}
                    style={{ backgroundColor: idx % 2 === 0 ? 'var(--brutalist-grid)' : 'var(--brutalist-bg)' }}
                  >
                    <td style={{ ...cell, fontWeight: 600 }}>{m.email}</td>
                    <td style={cell}>
                      <select
                        value={m.role}
                        onChange={(e) => onRole(m.id, e.target.value as MemberRole)}
                        className="px-2 py-1 border text-9px font-bold tracking-widest focus:outline-none"
                        style={field}
                      >
                        {ASSIGNABLE_ROLES.map((r) => (
                          <option key={r} value={r}>
                            {roleLabel(intl, r)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ ...cell, textAlign: 'right' }}>
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => onUnassign(m.id)}
                          title={intl.formatMessage({ defaultMessage: 'Remove from this team (keep in org)' })}
                          className="inline-flex items-center gap-1 px-2 py-1 border text-9px font-bold tracking-widest"
                          style={{
                            borderColor: 'var(--brutalist-border)',
                            color: 'var(--brutalist-muted)',
                            backgroundColor: 'transparent',
                          }}
                        >
                          {intl.formatMessage({ defaultMessage: 'UNASSIGN' })}
                        </button>
                        <button
                          onClick={() => onRemove(m.id)}
                          title={intl.formatMessage({ defaultMessage: 'Delete member from org' })}
                          className="inline-flex items-center gap-1 px-2 py-1 border text-9px font-bold tracking-widest"
                          style={{ borderColor: DANGER, color: DANGER, backgroundColor: 'transparent' }}
                        >
                          <Trash2 className="h-3 w-3" />
                          {intl.formatMessage({ defaultMessage: 'REMOVE' })}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

/* ============================ SHARED ============================ */

function ErrorLine({ message }: { message: string }) {
  return (
    <div
      className="px-3 py-2 text-xs font-bold tracking-widest border-2 flex items-start gap-2"
      style={{ backgroundColor: 'var(--brutalist-grid)', borderColor: DANGER, color: DANGER }}
    >
      <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
      <span>{message.toUpperCase()}</span>
    </div>
  );
}

function QuotaCard({
  title,
  value,
  sub,
  pct,
  over,
}: {
  title: string;
  value: string;
  sub: string;
  pct: number;
  over: boolean;
}) {
  const barColor = over || pct > 80 ? 'var(--brutalist-fg)' : 'var(--brutalist-muted)';
  return (
    <Card>
      <div className="p-5 border-b-2" style={grid}>
        <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
          {title}
        </h2>
      </div>
      <div className="p-5 space-y-3">
        <div className="text-2xl font-bold font-mono" style={{ color: 'var(--brutalist-fg)' }}>
          {value}
        </div>
        <div
          className="h-2 border"
          style={{ borderColor: 'var(--brutalist-border)', backgroundColor: 'var(--brutalist-grid)' }}
        >
          <div className="h-full" style={{ width: `${pct}%`, backgroundColor: barColor }} />
        </div>
        <p className="text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
          {sub}
        </p>
      </div>
    </Card>
  );
}

function MemberTable({
  members,
  allTeams,
  onRole,
  onMove,
  onRemove,
}: {
  members: Member[];
  allTeams: Workspace[];
  onRole: (id: string, role: MemberRole) => void;
  onMove: (id: string, workspaceId: string | null) => void;
  onRemove: (id: string) => void;
}) {
  const intl = useIntl();
  return (
    <div className="overflow-x-auto">
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: 'var(--brutalist-grid)' }}>
            {[
              intl.formatMessage({ defaultMessage: 'Email' }),
              intl.formatMessage({ defaultMessage: 'Role' }),
              intl.formatMessage({ defaultMessage: 'Team' }),
              '',
            ].map((h) => (
              <th
                key={h}
                style={{
                  padding: '0.6rem 1rem',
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
          {members.map((m, idx) => {
            const isOwner = m.role === 'owner';
            const cell: React.CSSProperties = {
              padding: '0.6rem 1rem',
              fontSize: '13px',
              color: 'var(--brutalist-fg)',
              borderBottom: '1px solid var(--brutalist-border)',
            };
            return (
              <tr
                key={m.id}
                style={{ backgroundColor: idx % 2 === 0 ? 'var(--brutalist-grid)' : 'var(--brutalist-bg)' }}
              >
                <td style={{ ...cell, fontWeight: 600 }}>{m.email}</td>
                <td style={cell}>
                  {isOwner ? (
                    <span className="text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-accent)' }}>
                      ★ {intl.formatMessage({ defaultMessage: 'OWNER' })}
                    </span>
                  ) : (
                    <select
                      value={m.role}
                      onChange={(e) => onRole(m.id, e.target.value as MemberRole)}
                      className="px-2 py-1 border text-9px font-bold tracking-widest focus:outline-none"
                      style={field}
                    >
                      {ASSIGNABLE_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {roleLabel(intl, r)}
                        </option>
                      ))}
                    </select>
                  )}
                </td>
                <td style={cell}>
                  {isOwner ? (
                    <span className="text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
                      —
                    </span>
                  ) : (
                    <select
                      value={m.workspaceId ?? ''}
                      onChange={(e) => onMove(m.id, e.target.value || null)}
                      className="px-2 py-1 border text-9px font-bold tracking-widest focus:outline-none"
                      style={field}
                    >
                      <option value="">{intl.formatMessage({ defaultMessage: '— no team —' })}</option>
                      {allTeams.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  )}
                </td>
                <td style={{ ...cell, textAlign: 'right' }}>
                  {!isOwner && (
                    <button
                      onClick={() => onRemove(m.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 border text-9px font-bold tracking-widest"
                      style={{ borderColor: DANGER, color: DANGER, backgroundColor: 'transparent' }}
                    >
                      <Trash2 className="h-3 w-3" />
                      {intl.formatMessage({ defaultMessage: 'REMOVE' })}
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
