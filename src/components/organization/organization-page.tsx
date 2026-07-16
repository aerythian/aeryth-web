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

const ASSIGNABLE_ROLES: MemberRole[] = ['admin', 'member', 'dpo'];
type Tab = 'members' | 'teams';

function fmtTokens(n: number | null): string {
  if (n === null) return 'Unlimited';
  if (n >= 1_000_000_000) return `${n / 1_000_000_000}B`;
  if (n >= 1_000_000) return `${n / 1_000_000}M`;
  return n.toLocaleString();
}

export function OrganizationPage() {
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

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* HEADER */}
      <div>
        <div className="flex items-center gap-3">
          <Building2 className="h-7 w-7" style={{ color: 'var(--brutalist-accent)' }} />
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--brutalist-fg)' }}>
            Organization
          </h1>
        </div>
        <p className="text-xs tracking-widest mt-2" style={{ color: 'var(--brutalist-muted)' }}>
          Your billing account — manage members &amp; teams. Plan &amp; quota are shared across all teams.
        </p>
      </div>

      <HierarchyBanner highlight="organization" />

      {/* PLAN + QUOTA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
            <Crown className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
            <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
              CURRENT PLAN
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
                  {quota.features.toUpperCase()}
                </p>
                <Link
                  to="/pricing"
                  className="mt-2 w-full py-2 text-xs font-bold tracking-widest border-2 flex items-center justify-center gap-2"
                  style={accentBtn}
                >
                  <ArrowUpRight className="h-4 w-4" />
                  {plan === 'enterprise' ? 'MANAGE PLAN' : 'UPGRADE PLAN'}
                </Link>
              </>
            )}
          </div>
        </Card>

        <QuotaCard
          title="USERS"
          value={`${memberCount}${quota.quotaUsers !== null ? ` / ${quota.quotaUsers}` : ''}`}
          sub={quota.quotaUsers === null ? 'SEAT-BASED' : 'ACROSS ALL TEAMS'}
          pct={quota.quotaUsers ? Math.min(100, (memberCount / quota.quotaUsers) * 100) : 0}
          over={usersOverLimit}
        />

        <QuotaCard
          title="TOKENS / MONTH"
          value={`${fmtTokens(tokensUsed)}${quota.quotaTokensMonth !== null ? ` / ${fmtTokens(quota.quotaTokensMonth)}` : ''}`}
          sub={`RETENTION ${quota.retentionDays ?? '—'} DAYS`}
          pct={tokenPct}
          over={false}
        />
      </div>

      {usersOverLimit && (
        <div
          className="border-2 p-4 flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: DANGER, backgroundColor: 'rgba(139,91,91,0.08)' }}
        >
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest" style={{ color: DANGER }}>
            <AlertTriangle className="h-4 w-4" />
            USER LIMIT REACHED — UPGRADE TO ADD SEATS.
          </div>
          <Link to="/pricing" className="px-4 py-2 text-9px font-bold tracking-widest border-2" style={accentBtn}>
            UPGRADE ▸
          </Link>
        </div>
      )}

      {/* TABS */}
      <div className="flex gap-0 border-b-2" style={{ borderColor: 'var(--brutalist-border)' }}>
        {(
          [
            { id: 'members', label: 'MEMBERS', icon: Users, count: memberCount },
            { id: 'teams', label: 'TEAMS', icon: FolderKanban, count: workspaces?.length ?? 0 },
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
            ADD MEMBER TO ORGANIZATION
          </h2>
        </div>
        <form onSubmit={handleAdd} className="p-5 flex flex-col sm:flex-row gap-3 sm:items-end">
          <div className="flex-1">
            <Input
              label="Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="dev@acme.com"
            />
          </div>
          <div className="space-y-2 sm:w-44">
            <label className="block text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole_(e.target.value as MemberRole)}
              className="w-full px-3 py-2 border-2 focus:outline-none"
              style={field}
            >
              {ASSIGNABLE_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={invite.isPending || quotaReached}
            title={quotaReached ? 'User limit reached — upgrade to add seats' : undefined}
            className="px-6 py-2 text-xs font-bold tracking-widest border-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            style={accentBtn}
          >
            <Plus className="h-4 w-4" />
            {invite.isPending ? 'ADDING...' : 'ADD MEMBER ▸'}
          </button>
        </form>
        {quotaReached && (
          <div className="px-5 pb-5">
            <ErrorLine message="User limit reached for this plan — upgrade to add more seats" />
          </div>
        )}
        {invite.isError && (
          <div className="px-5 pb-5">
            <ErrorLine message={(invite.error as Error).message} />
          </div>
        )}
        {invitation && <InvitationLink invitation={invitation} />}
        <p className="px-5 pb-5 text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
          Invitations are pending until accepted. Accepted members start with no team.
        </p>
      </Card>

      {/* DIRECTORY */}
      <Card>
        <div className="p-5 border-b-2 flex items-center gap-2" style={grid}>
          <Users className="h-5 w-5" style={{ color: 'var(--brutalist-accent)' }} />
          <h2 className="text-sm font-bold tracking-widest" style={{ color: 'var(--brutalist-fg)' }}>
            DIRECTORY [ {members.length} ]
          </h2>
        </div>
        {members.length === 0 ? (
          <div
            className="p-10 text-center text-xs font-bold tracking-widest"
            style={{ color: 'var(--brutalist-muted)' }}
          >
            NO MEMBERS YET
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
        INVITATION READY FOR {invitation.email.toUpperCase()}
      </p>
      <p className="text-9px tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
        Share this one-time link through an approved channel. EXPIRES {new Date(invitation.expiresAt).toLocaleString()}.
      </p>
      <div className="flex gap-2">
        <input
          value={invitationUrl}
          readOnly
          aria-label="Invitation link"
          className="min-w-0 flex-1 px-3 py-2 border-2 text-xs font-mono focus:outline-none"
          style={field}
        />
        <button
          type="button"
          onClick={() => void copy()}
          className="shrink-0 px-3 py-2 border-2"
          style={accentBtn}
          title="Copy invitation link"
          aria-label="Copy invitation link"
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>
      {copied && (
        <p className="text-9px font-bold tracking-widest" style={{ color: OK }}>
          INVITATION LINK COPIED
        </p>
      )}
    </div>
  );
}

/* ============================= TEAMS TAB ============================= */

function TeamsTab({ members, workspaces }: { members: Member[]; workspaces: Workspace[] }) {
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
            NEW TEAM
          </h2>
        </div>
        <form onSubmit={handleCreateTeam} className="p-5 flex flex-col sm:flex-row gap-3 sm:items-end">
          <div className="flex-1">
            <Input
              label="Team name"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              required
              placeholder="Data / Engineering / Finance…"
            />
          </div>
          <button
            type="submit"
            disabled={createWorkspace.isPending}
            className="px-6 py-2 text-xs font-bold tracking-widest border-2 flex items-center justify-center gap-2 disabled:opacity-50"
            style={accentBtn}
          >
            <Plus className="h-4 w-4" />
            {createWorkspace.isPending ? 'CREATING...' : 'CREATE TEAM ▸'}
          </button>
        </form>
      </Card>

      {workspaces.length === 0 ? (
        <Card className="p-10 text-center">
          <FolderKanban className="h-8 w-8 mx-auto mb-3" style={{ color: 'var(--brutalist-border)' }} />
          <p className="text-xs font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
            NO TEAMS YET — CREATE ONE ABOVE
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
                n > 0 ? `\n\n${n} member${n > 1 ? 's' : ''} and all ingestion keys of this team will be deleted.` : '';
              if (window.confirm(`Delete team "${ws.name}"?${warn}\n\nThis cannot be undone.`))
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
            CONNECT DEVICES ▸
          </Link>
          <button
            onClick={onDeleteTeam}
            disabled={deleting}
            title="Delete team"
            className="inline-flex items-center gap-1 px-2 py-1 border text-9px font-bold tracking-widest disabled:opacity-50"
            style={{ borderColor: DANGER, color: DANGER, backgroundColor: 'transparent' }}
          >
            <Trash2 className="h-3 w-3" />
            {deleting ? '...' : 'DELETE TEAM'}
          </button>
        </div>
      </div>

      {deleteError && (
        <div
          className="px-4 py-2 text-9px font-bold tracking-widest border-b flex items-center gap-2"
          style={{ backgroundColor: 'rgba(139,91,91,0.1)', borderColor: DANGER, color: DANGER }}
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
          ADD EXISTING MEMBER
        </span>
        <select
          value={pick}
          onChange={(e) => setPick(e.target.value)}
          className="flex-1 px-3 py-2 border-2 focus:outline-none text-sm"
          style={field}
        >
          <option value="">— select a member —</option>
          {candidates.map((m) => (
            <option key={m.id} value={m.id}>
              {m.email}
              {m.workspaceId ? ' (reassign)' : ' (no team)'}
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
          ASSIGN
        </button>
      </form>

      {members.length === 0 ? (
        <div className="p-6 text-center text-9px font-bold tracking-widest" style={{ color: 'var(--brutalist-muted)' }}>
          NO MEMBERS IN THIS TEAM YET
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--brutalist-grid)' }}>
                {['Email', 'Role', ''].map((h) => (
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
                            {r.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ ...cell, textAlign: 'right' }}>
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => onUnassign(m.id)}
                          title="Remove from this team (keep in org)"
                          className="inline-flex items-center gap-1 px-2 py-1 border text-9px font-bold tracking-widest"
                          style={{
                            borderColor: 'var(--brutalist-border)',
                            color: 'var(--brutalist-muted)',
                            backgroundColor: 'transparent',
                          }}
                        >
                          UNASSIGN
                        </button>
                        <button
                          onClick={() => onRemove(m.id)}
                          title="Delete member from org"
                          className="inline-flex items-center gap-1 px-2 py-1 border text-9px font-bold tracking-widest"
                          style={{ borderColor: DANGER, color: DANGER, backgroundColor: 'transparent' }}
                        >
                          <Trash2 className="h-3 w-3" />
                          REMOVE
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
      style={{ backgroundColor: 'rgba(139,91,91,0.1)', borderColor: DANGER, color: DANGER }}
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
  const barColor = over ? DANGER : pct > 80 ? '#b5893d' : OK;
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
  return (
    <div className="overflow-x-auto">
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: 'var(--brutalist-grid)' }}>
            {['Email', 'Role', 'Team', ''].map((h) => (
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
                      ★ OWNER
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
                          {r.toUpperCase()}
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
                      <option value="">— no team —</option>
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
                      REMOVE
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
