import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';
import { Filter } from 'lucide-react';
import { useWorkspaces, useMembers } from '@/app/hooks/use-workspace';
import { useCurrentUser } from '@/app/auth/use-current-user';
import { field } from '@/ui-elements/brutalist';
import { useIntl } from 'react-intl';

/**
 * Dashboard team filter. Holds the selected team (workspace) and exposes the
 * member ids of that team so KPI queries can scope to it. "All" = no filter.
 *
 * Events are attributed to a member via the ingestion key, so an event belongs
 * to a team iff its `userId` is one of the team's member ids.
 */
interface TeamFilterValue {
  teamId: string | null; // null = all teams
  setTeamId: (id: string | null) => void;
  /** Member ids to scope to; undefined = no filter (all). */
  userIds: string[] | undefined;
  /** When true the bar is hidden and scope is forced (regular users → own data only). */
  locked: boolean;
}

const Ctx = createContext<TeamFilterValue>({ teamId: null, setTeamId: () => {}, userIds: undefined, locked: false });

export function useTeamFilter() {
  return useContext(Ctx);
}

export function TeamFilterProvider({ children }: PropsWithChildren) {
  const [teamId, setTeamId] = useState<string | null>(null);
  const { data: members } = useMembers();
  const { user, isUser } = useCurrentUser();

  const userIds = useMemo(() => {
    // Regular users are locked to their own usage. Events are attributed to a member id,
    // so scope by the member that matches the signed-in email; fall back to the user id.
    if (isUser) {
      const mine = (members ?? [])
        .filter((m) => m.email?.toLowerCase() === user?.email?.toLowerCase())
        .map((m) => m.id);
      return mine.length ? mine : user?.id ? [user.id] : [];
    }
    if (!teamId) return undefined;
    return (members ?? []).filter((m) => m.workspaceId === teamId).map((m) => m.id);
  }, [isUser, user, teamId, members]);

  return <Ctx.Provider value={{ teamId, setTeamId, userIds, locked: isUser }}>{children}</Ctx.Provider>;
}

/** Pill bar to pick the team scope. Renders nothing useful until workspaces load. */
export function TeamFilterBar() {
  const intl = useIntl();
  const { teamId, setTeamId, locked } = useTeamFilter();
  const { data: workspaces } = useWorkspaces();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const q = query.trim().toUpperCase();
  const teams = (workspaces ?? []).map((w) => ({ id: w.id as string | null, name: w.name.toUpperCase() }));
  // "ALL TEAMS" is always available; the search only narrows the actual teams.
  const filteredTeams = q ? teams.filter((t) => t.name.includes(q)) : teams;
  const options = [
    { id: null as string | null, name: intl.formatMessage({ defaultMessage: 'ALL TEAMS' }) },
    ...filteredTeams,
  ];

  const toggleSearch = () => {
    setSearchOpen((v) => {
      if (v) setQuery(''); // closing clears the filter
      return !v;
    });
  };

  // Regular users don't get team/workspace scoping — hide the bar entirely.
  if (locked) return null;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <button
        onClick={toggleSearch}
        title={
          searchOpen
            ? intl.formatMessage({ defaultMessage: 'Close team search' })
            : intl.formatMessage({ defaultMessage: 'Search teams' })
        }
        aria-label={
          searchOpen
            ? intl.formatMessage({ defaultMessage: 'Close team search' })
            : intl.formatMessage({ defaultMessage: 'Search teams' })
        }
        className="flex items-center justify-center p-1 transition-colors"
        style={{
          background: 'transparent',
          border: 'none',
          color: searchOpen ? 'var(--brutalist-accent)' : 'var(--brutalist-muted)',
        }}
      >
        <Filter className="h-4 w-4" />
      </button>
      {searchOpen ? (
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={intl.formatMessage({ defaultMessage: 'SEARCH TEAMS…' })}
          className="px-2 py-1.5 border-2 text-9px font-bold tracking-widest focus:outline-none w-40"
          style={field}
        />
      ) : (
        <span className="text-9px font-bold tracking-widest mr-1" style={{ color: 'var(--brutalist-muted)' }}>
          {intl.formatMessage({ defaultMessage: 'TEAM' })}
        </span>
      )}
      {options.map((o) => {
        const active = teamId === o.id;
        return (
          <button
            key={o.id ?? 'all'}
            onClick={() => setTeamId(o.id)}
            className="px-3 py-1.5 border-2 text-9px font-bold tracking-widest transition-all"
            style={
              active
                ? {
                    backgroundColor: 'var(--brutalist-accent)',
                    borderColor: 'var(--brutalist-accent)',
                    color: 'var(--brutalist-bg)',
                  }
                : field
            }
          >
            {o.name}
          </button>
        );
      })}
    </div>
  );
}
