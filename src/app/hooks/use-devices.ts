import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { devicesApi, type UpsertDeviceInput, type UpsertKeyIdentityInput } from '@/app/api/devices';

const QK = {
  devices: ['devices'] as const,
  keyIdentities: ['devices', 'key-identities'] as const,
};

export function useDevices() {
  return useQuery({ queryKey: QK.devices, queryFn: devicesApi.list, staleTime: 30_000 });
}

export function useKeyIdentities() {
  return useQuery({ queryKey: QK.keyIdentities, queryFn: devicesApi.listKeyIdentities, staleTime: 30_000 });
}

export function useUpsertDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpsertDeviceInput) => devicesApi.upsert(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QK.devices }),
  });
}

export function useUpsertKeyIdentity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpsertKeyIdentityInput) => devicesApi.upsertKeyIdentity(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QK.keyIdentities }),
  });
}
