import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  keysService,
  type AddKeyInput,
  type ProvisionKeyInput,
} from '@/components/keys/keys.api';

const KEYS_QUERY_KEY = ['ai', 'keys'] as const;

export function useApiKeys() {
  return useQuery({
    queryKey: KEYS_QUERY_KEY,
    queryFn: () => keysService.list(),
    staleTime: 15 * 1000,
  });
}

export function useProvisionKey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProvisionKeyInput) => keysService.provision(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS_QUERY_KEY }),
  });
}

export function useAddKey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AddKeyInput) => keysService.addExternal(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS_QUERY_KEY }),
  });
}

export function useRevokeKey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => keysService.revoke(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS_QUERY_KEY }),
  });
}
