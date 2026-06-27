import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  workspaceService,
  type MemberRole,
} from '@/app/api/workspace';
import type { Plan } from '@/types';

const QK = {
  account: ['org', 'account'] as const,
  workspaces: ['org', 'workspaces'] as const,
  members: ['org', 'members'] as const,
  keys: (wsId: string) => ['org', 'keys', wsId] as const,
};

// --- account / plan ---------------------------------------------------------

export function useAccount() {
  return useQuery({ queryKey: QK.account, queryFn: () => workspaceService.getAccount(), staleTime: 30_000 });
}

export function useSetPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (plan: Plan) => workspaceService.setPlan(plan),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.account }),
  });
}

// --- workspaces -------------------------------------------------------------

export function useWorkspaces() {
  return useQuery({ queryKey: QK.workspaces, queryFn: () => workspaceService.listWorkspaces(), staleTime: 10_000 });
}

export function useWorkspace(id: string) {
  return useQuery({
    queryKey: [...QK.workspaces, id],
    queryFn: () => workspaceService.getWorkspace(id),
    enabled: !!id,
  });
}

export function useCreateWorkspace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => workspaceService.createWorkspace(name),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.workspaces }),
  });
}

export function useDeleteWorkspace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => workspaceService.deleteWorkspace(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.workspaces });
      qc.invalidateQueries({ queryKey: QK.members });
    },
  });
}

// --- ingestion keys ---------------------------------------------------------

export function useIngestKeys(workspaceId: string) {
  return useQuery({
    queryKey: QK.keys(workspaceId),
    queryFn: () => workspaceService.listKeys(workspaceId),
    enabled: !!workspaceId,
  });
}

export function useCreateIngestKey(workspaceId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { label: string; memberId: string | null; openRouterKey?: string | null }) =>
      workspaceService.createKey(workspaceId, input.label, input.memberId, input.openRouterKey ?? null),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.keys(workspaceId) });
      qc.invalidateQueries({ queryKey: QK.workspaces });
    },
  });
}

export function useRevokeIngestKey(workspaceId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (keyId: string) => workspaceService.revokeKey(keyId),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.keys(workspaceId) }),
  });
}

// --- members ----------------------------------------------------------------

export function useMembers() {
  return useQuery({ queryKey: QK.members, queryFn: () => workspaceService.listMembers(), staleTime: 30_000 });
}

/**
 * Resolver: usage stats key events by member id, but the UI should show the email.
 * Returns `(id) => email`, falling back gracefully when an id has no matching member
 * (already-an-email, machine key, or unattributed traffic).
 */
export function useMemberEmail() {
  const { data: members } = useMembers();
  return useMemo(() => {
    const byId = new Map((members ?? []).map((m) => [m.id, m.email]));
    return (id: string | null | undefined): string => {
      if (!id) return 'unattributed';
      return byId.get(id) ?? (id.includes('@') ? id : 'unattributed');
    };
  }, [members]);
}

export function useInviteMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { email: string; role: MemberRole; workspaceId?: string | null }) =>
      workspaceService.inviteMember(input.email, input.role, input.workspaceId ?? null),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.members }),
  });
}

export function useMoveMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; workspaceId: string | null }) =>
      workspaceService.moveMember(input.id, input.workspaceId),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.members }),
  });
}

export function useRemoveMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => workspaceService.removeMember(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.members }),
  });
}

export function useSetMemberRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; role: MemberRole }) =>
      workspaceService.setMemberRole(input.id, input.role),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.members }),
  });
}
