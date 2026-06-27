import { API_CONFIG } from '../config/api';
import { authService } from './auth.service';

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

export type Plan = 'free' | 'starter' | 'business' | 'enterprise';
export type MemberRole = 'owner' | 'admin' | 'member' | 'dpo';

export interface PlanQuota {
  plan: Plan;
  quotaUsers: number | null; // null = unlimited / seat-based
  quotaTokensMonth: number | null;
  retentionDays: number | null;
  features: string;
}

/** Plan -> quota mapping (PRD §3ter.5). Mirrors backend PLAN_QUOTAS. */
export const PLAN_QUOTAS: Record<Plan, PlanQuota> = {
  free: { plan: 'free', quotaUsers: 1, quotaTokensMonth: 10_000_000, retentionDays: 7, features: 'Visibility only' },
  starter: { plan: 'starter', quotaUsers: 25, quotaTokensMonth: 100_000_000, retentionDays: 30, features: '+ Optimization, alerts, export' },
  business: { plan: 'business', quotaUsers: null, quotaTokensMonth: 1_000_000_000, retentionDays: 390, features: '+ Shadow AI, team attribution, chargeback' },
  enterprise: { plan: 'enterprise', quotaUsers: null, quotaTokensMonth: null, retentionDays: 395, features: '+ DPO console, RAG perso/pro, kill-switch' },
};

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

/** Metadata view of an ingestion key — secret is never returned after creation. */
export interface IngestKeyView {
  id: string;
  workspaceId: string;
  label: string;
  memberId: string | null;
  revokedAt: string | null;
  createdAt: string;
}

/** Created once: carries the cleartext secret + dedicated URL + install command. */
export interface MintedIngestKey extends IngestKeyView {
  secret: string;
  ingestUrl: string;
  installCommand: string;
}

// --- current-workspace selection (UI-only, no backend route) ----------------

const LS_CURRENT_WS = 'aery_current_workspace';

class WorkspaceService {
  private authHeaders(json = false): HeadersInit {
    const token = authService.getToken();
    return {
      ...(json ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  /** Single fetch wrapper: throws a readable Error on any non-2xx response. */
  private async request<T>(path: string, init?: RequestInit & { json?: boolean }): Promise<T> {
    const res = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      ...init,
      headers: { ...this.authHeaders(init?.json), ...(init?.headers ?? {}) },
    });
    if (!res.ok) {
      let message = `${res.status} ${res.statusText}`;
      try {
        const body = await res.json();
        if (body?.message) message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
      } catch {
        // non-JSON error body — keep status text
      }
      throw new Error(message);
    }
    if (res.status === 204) return undefined as T;
    return res.json() as Promise<T>;
  }

  // --- account / plan -------------------------------------------------------

  async getAccount(): Promise<Account> {
    const a = await this.request<Account & { plan: Plan }>(API_CONFIG.endpoints.org.account);
    return { id: a.id, name: a.name, plan: a.plan, createdAt: a.createdAt };
  }

  async setPlan(plan: Plan): Promise<Account> {
    return this.request<Account>(`${API_CONFIG.endpoints.org.account}/plan`, {
      method: 'PATCH',
      json: true,
      body: JSON.stringify({ plan }),
    });
  }

  // --- workspaces -----------------------------------------------------------

  async listWorkspaces(): Promise<Workspace[]> {
    const rows = await this.request<Partial<Workspace>[]>(API_CONFIG.endpoints.org.workspaces);
    return rows.map((w) => this.normalizeWorkspace(w));
  }

  /** Backend workspace rows lack UI-only fields (status/counts) — default them. */
  private normalizeWorkspace(w: Partial<Workspace>): Workspace {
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

  async getWorkspace(id: string): Promise<Workspace> {
    const w = await this.request<Partial<Workspace>>(`${API_CONFIG.endpoints.org.workspaces}/${id}`);
    return this.normalizeWorkspace(w);
  }

  async createWorkspace(name: string): Promise<Workspace> {
    const w = await this.request<Partial<Workspace>>(API_CONFIG.endpoints.org.workspaces, {
      method: 'POST',
      json: true,
      body: JSON.stringify({ name }),
    });
    return this.normalizeWorkspace(w);
  }

  async deleteWorkspace(id: string): Promise<void> {
    await this.request<{ ok: true }>(`${API_CONFIG.endpoints.org.workspaces}/${id}`, { method: 'DELETE' });
  }

  // --- ingestion keys -------------------------------------------------------

  async listKeys(workspaceId: string): Promise<IngestKeyView[]> {
    return this.request<IngestKeyView[]>(`${API_CONFIG.endpoints.org.workspaces}/${workspaceId}/keys`);
  }

  async createKey(
    workspaceId: string,
    label: string,
    memberId: string | null,
    openRouterKey: string | null = null,
  ): Promise<MintedIngestKey> {
    return this.request<MintedIngestKey>(`${API_CONFIG.endpoints.org.workspaces}/${workspaceId}/keys`, {
      method: 'POST',
      json: true,
      body: JSON.stringify({ label, memberId, openRouterKey }),
    });
  }

  async revokeKey(keyId: string): Promise<void> {
    await this.request<{ ok: true }>(`${API_CONFIG.endpoints.org.ingestKeys}/${keyId}`, { method: 'DELETE' });
  }

  // --- members --------------------------------------------------------------

  async listMembers(): Promise<Member[]> {
    return this.request<Member[]>(API_CONFIG.endpoints.org.members);
  }

  /** Add a member to the org. Optional workspaceId assigns them to a team immediately. */
  async inviteMember(email: string, role: MemberRole, workspaceId: string | null = null): Promise<Member> {
    return this.request<Member>(API_CONFIG.endpoints.org.members, {
      method: 'POST',
      json: true,
      body: JSON.stringify({ email, role, workspaceId }),
    });
  }

  async removeMember(id: string): Promise<void> {
    await this.request<{ ok: true }>(`${API_CONFIG.endpoints.org.members}/${id}`, { method: 'DELETE' });
  }

  async setMemberRole(id: string, role: MemberRole): Promise<Member> {
    return this.request<Member>(`${API_CONFIG.endpoints.org.members}/${id}`, {
      method: 'PATCH',
      json: true,
      body: JSON.stringify({ role }),
    });
  }

  /** Assign/move a member to a team, or remove from any team (workspaceId null). */
  async moveMember(id: string, workspaceId: string | null): Promise<Member> {
    return this.request<Member>(`${API_CONFIG.endpoints.org.members}/${id}/team`, {
      method: 'PATCH',
      json: true,
      body: JSON.stringify({ workspaceId }),
    });
  }

  // --- current workspace selection (UI scoping, no backend route) -----------

  getCurrentWorkspaceId(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(LS_CURRENT_WS);
  }

  setCurrentWorkspaceId(id: string): void {
    if (typeof window !== 'undefined') localStorage.setItem(LS_CURRENT_WS, id);
  }
}

export const workspaceService = new WorkspaceService();
