"use client";

import { createContext, useContext, useMemo, useState, type PropsWithChildren } from "react";
import { Filter } from "lucide-react";
import { useWorkspaces, useMembers } from "@/lib/hooks/use-workspace";
import { field } from "@/lib/brutalist";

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
  /** Member ids of the selected team; undefined = no filter (all). */
  userIds: string[] | undefined;
}

const Ctx = createContext<TeamFilterValue>({ teamId: null, setTeamId: () => {}, userIds: undefined });

export function useTeamFilter() {
  return useContext(Ctx);
}

export function TeamFilterProvider({ children }: PropsWithChildren) {
  const [teamId, setTeamId] = useState<string | null>(null);
  const { data: members } = useMembers();

  const userIds = useMemo(() => {
    if (!teamId) return undefined;
    return (members ?? []).filter((m) => m.workspaceId === teamId).map((m) => m.id);
  }, [teamId, members]);

  return <Ctx.Provider value={{ teamId, setTeamId, userIds }}>{children}</Ctx.Provider>;
}

/** Pill bar to pick the team scope. Renders nothing useful until workspaces load. */
export function TeamFilterBar() {
  const { teamId, setTeamId } = useTeamFilter();
  const { data: workspaces } = useWorkspaces();

  const options = [{ id: null as string | null, name: "ALL TEAMS" }, ...(workspaces ?? []).map((w) => ({ id: w.id, name: w.name.toUpperCase() }))];

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Filter className="h-4 w-4" style={{ color: "var(--brutalist-muted)" }} />
      <span className="text-9px font-bold tracking-widest mr-1" style={{ color: "var(--brutalist-muted)" }}>
        TEAM
      </span>
      {options.map((o) => {
        const active = teamId === o.id;
        return (
          <button
            key={o.id ?? "all"}
            onClick={() => setTeamId(o.id)}
            className="px-3 py-1.5 border-2 text-9px font-bold tracking-widest transition-all"
            style={
              active
                ? { backgroundColor: "var(--brutalist-accent)", borderColor: "var(--brutalist-accent)", color: "var(--brutalist-bg)" }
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
