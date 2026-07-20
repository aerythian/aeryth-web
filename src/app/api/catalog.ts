import { apiClient } from '@/app/api/client';
import { endpoints } from '@/app/api/endpoints';

export interface CatalogProvider {
  id: string;
  providerId: string;
  displayName: string;
  kind: 'api' | 'shadow';
  hosts: string[];
  approved: boolean;
  inherited: boolean;
}

export interface CatalogModel {
  id: string;
  name: string;
  providerId: string | null;
  approved: boolean;
  inherited: boolean;
}

export const catalogService = {
  listProviders: () => apiClient.get<CatalogProvider[]>(endpoints.catalog.providers),

  updateProviderApproval: (id: string, approved: boolean) =>
    apiClient.patch<CatalogProvider>(`${endpoints.catalog.providers}/${id}`, { approved }),

  listModels: () => apiClient.get<CatalogModel[]>(endpoints.catalog.models),

  updateModelApproval: (id: string, approved: boolean) =>
    apiClient.patch<CatalogModel>(`${endpoints.catalog.models}/${id}`, { approved }),
};
