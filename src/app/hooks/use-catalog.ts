import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogService, type CatalogModel, type CatalogProvider } from '@/app/api/catalog';

const providerQueryKey = ['catalog', 'providers'] as const;
const modelQueryKey = ['catalog', 'models'] as const;

export function useCatalogProviders() {
  return useQuery({
    queryKey: providerQueryKey,
    queryFn: catalogService.listProviders,
    staleTime: 30 * 1000,
  });
}

export function useCatalogModels() {
  return useQuery({
    queryKey: modelQueryKey,
    queryFn: catalogService.listModels,
    staleTime: 30 * 1000,
  });
}

export function useUpdateProviderApproval() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, approved }: { id: string; approved: boolean }) =>
      catalogService.updateProviderApproval(id, approved),
    onSuccess: (updated: CatalogProvider) => {
      queryClient.setQueryData<CatalogProvider[]>(providerQueryKey, (current) =>
        current?.map((provider) => (provider.id === updated.id ? updated : provider)),
      );
    },
  });
}

export function useUpdateModelApproval() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, approved }: { id: string; approved: boolean }) =>
      catalogService.updateModelApproval(id, approved),
    onSuccess: (updated: CatalogModel) => {
      queryClient.setQueryData<CatalogModel[]>(modelQueryKey, (current) =>
        current?.map((model) => (model.id === updated.id ? updated : model)),
      );
    },
  });
}
