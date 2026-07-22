import { apiClient } from '@/app/api/client';
import { endpoints } from '@/app/api/endpoints';
import { authStore } from '@/app/auth/auth-store';
import type { Plan } from '@/types';

/**
 * Org / Workspace / Ingestion-key resource model (PRD §3ter).
 *
 *   Account (org)  -> billing + quota (the plan lives here)
 *     Workspace    -> isolated project (app / env / client)
 *       IngestKey  -> dedicated ingestion URL + secret, one per member/machine
 *
 * Every method talks to the real backend (NestJS `OrgController`, §3ter.3) and
 * surfaces errors to the caller — there is no localStorage fallback. The only
 * client-local state is the "current workspace" UI selection, which has no
 * backend route.
 */

export type MemberRole = 'owner' | 'admin' | 'member' | 'dpo';

export interface Account {
  id: string;
  name: string;
  plan: Plan;
  createdAt: string;
}

export type WorkspaceStatus = 'waiting' | 'connected';

export interface Workspace {
  id: string;
  accountId: string;
  name: string;
  status: WorkspaceStatus;
  keyCount: number;
  eventCount: number;
  createdAt: string;
}

export interface Member {
  id: string;
  accountId: string;
  /** Team (workspace) the member belongs to. Null for an unassigned owner. */
  workspaceId: string | null;
  email: string;
  role: MemberRole;
  createdAt: string;
}

/** A pending invitation. It becomes a Member only after the recipient accepts it. */
export interface MemberInvitation {
  id: string;
  email: string;
  role: MemberRole;
  workspaceId: string | null;
  expiresAt: string;
  acceptanceToken: string;
}

/** Metadata view of an ingestion key — secret is never returned after creation. */
export interface IngestKeyView {
  id: string;
  workspaceId: string;
  label: string;
  memberId: string | null;
  revokedAt: string | null;
  createdAt: string;
}

/**
 * Created once. `setupToken` encodes the ingestion URL and the secret together — it is the
 * only thing the user has to carry to their machine, and `setupCommand` is it wrapped in the
 * command that consumes it. The bare `secret` and `ingestUrl` are exposed for debugging.
 */
export interface MintedIngestKey extends IngestKeyView {
  secret: string;
  ingestUrl: string;
  setupToken: string;
  setupCommand: string;
}

// --- current-workspace selection (UI-only, no backend route) ----------------

const LS_CURRENT_WS = 'aeryth_current_workspace';

function currentWorkspaceStorageKey(): string | null {
  const user = authStore.getUser();
  return user ? `${LS_CURRENT_WS}:${user.id}` : null;
}

const org = endpoints.org;

/** Backend workspace rows lack UI-only fields (status/counts) — default them. */
function normalizeWorkspace(w: Partial<Workspace>): Workspace {
  return {
    id: w.id!,
    accountId: w.accountId ?? '',
    name: w.name ?? 'workspace',
    status: w.status ?? 'waiting',
    keyCount: w.keyCount ?? 0,
    eventCount: w.eventCount ?? 0,
    createdAt: w.createdAt ?? '',
  };
}

export const workspaceService = {
  // --- account / plan -------------------------------------------------------

  async getAccount(): Promise<Account> {
    const a = await apiClient.get<Account & { plan: Plan }>(org.account);
    return { id: a.id, name: a.name, plan: a.plan, createdAt: a.createdAt };
  },

  setPlan: (plan: Plan) => apiClient.patch<Account>(`${org.account}/plan`, { plan }),

  // --- workspaces -----------------------------------------------------------

  async listWorkspaces(): Promise<Workspace[]> {
    const rows = await apiClient.get<Partial<Workspace>[]>(org.workspaces);
    return rows.map(normalizeWorkspace);
  },

  async getWorkspace(id: string): Promise<Workspace> {
    return normalizeWorkspace(await apiClient.get<Partial<Workspace>>(`${org.workspaces}/${id}`));
  },

  async createWorkspace(name: string): Promise<Workspace> {
    return normalizeWorkspace(await apiClient.post<Partial<Workspace>>(org.workspaces, { name }));
  },

  deleteWorkspace: (id: string) => apiClient.delete<void>(`${org.workspaces}/${id}`),

  // --- ingestion keys -------------------------------------------------------

  listKeys: (workspaceId: string) => apiClient.get<IngestKeyView[]>(`${org.workspaces}/${workspaceId}/keys`),

  createKey: (workspaceId: string, label: string, memberId: string | null) =>
    apiClient.post<MintedIngestKey>(`${org.workspaces}/${workspaceId}/keys`, { label, memberId }),

  revokeKey: (keyId: string) => apiClient.delete<void>(`${org.ingestKeys}/${keyId}`),

  // --- members --------------------------------------------------------------

  listMembers: () => apiClient.get<Member[]>(org.members),

  /** Create a pending invitation. Optional workspaceId assigns the accepted member to a team. */
  inviteMember: (email: string, role: MemberRole, workspaceId: string | null = null) =>
    apiClient.post<MemberInvitation>(org.members, { email, role, workspaceId }),

  removeMember: (id: string) => apiClient.delete<void>(`${org.members}/${id}`),

  setMemberRole: (id: string, role: MemberRole) => apiClient.patch<Member>(`${org.members}/${id}`, { role }),

  /** Assign/move a member to a team, or remove from any team (workspaceId null). */
  moveMember: (id: string, workspaceId: string | null) =>
    apiClient.patch<Member>(`${org.members}/${id}/team`, { workspaceId }),

  // --- current workspace selection (UI scoping, no backend route) -----------

  getCurrentWorkspaceId: (): string | null => {
    const key = currentWorkspaceStorageKey();
    return key ? localStorage.getItem(key) : null;
  },

  setCurrentWorkspaceId: (id: string): void => {
    const key = currentWorkspaceStorageKey();
    if (key) localStorage.setItem(key, id);
  },
};
