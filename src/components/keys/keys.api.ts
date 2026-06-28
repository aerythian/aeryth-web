import { apiClient } from '@/app/api/client';
import { endpoints } from '@/app/api/endpoints';

export type ApiKeySource = 'provisioned' | 'byok';

/** Metadata-only view of an API key — the backend never returns the secret. */
export interface ApiKeyView {
  id: string;
  provider: string;
  source: ApiKeySource | string;
  name: string;
  keyHash: string | null;
  limitUsd: string | null;
  disabled: boolean;
  createdAt: string;
}

/** Provisioning returns the freshly-minted secret exactly once. */
export type ProvisionedKey = ApiKeyView & { key: string };

export interface ProvisionKeyInput {
  name?: string;
  limitUsd?: number;
}

export interface AddKeyInput {
  provider: string;
  name: string;
  key: string;
  limitUsd?: number;
}

export const keysService = {
  list: () => apiClient.get<ApiKeyView[]>(endpoints.ai.keys),

  /** Mint a brand-new OpenRouter key. Secret is present on the response, once. */
  provision: (input: ProvisionKeyInput) =>
    apiClient.post<ProvisionedKey>(endpoints.ai.provisionKey, input),

  /** Register an external (bring-your-own) key. */
  addExternal: (input: AddKeyInput) => apiClient.post<ApiKeyView>(endpoints.ai.keys, input),

  revoke: (id: string) => apiClient.delete<void>(`${endpoints.ai.keys}/${id}`),
};
