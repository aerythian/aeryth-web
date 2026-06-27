import { API_CONFIG } from '@/app/api/endpoints';
import { authStore } from '@/app/auth/auth-store';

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

class KeysService {
  private authHeaders(json = false): HeadersInit {
    const token = authStore.getToken();
    return {
      ...(json ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  private async parse<T>(res: Response): Promise<T> {
    if (!res.ok) {
      let message = `Request failed (${res.status})`;
      try {
        const body = await res.json();
        message = body.message || message;
      } catch {
        /* non-JSON error body */
      }
      throw new Error(message);
    }
    // 204 / empty bodies (e.g. revoke returns { ok: true })
    const text = await res.text();
    return (text ? JSON.parse(text) : undefined) as T;
  }

  async list(): Promise<ApiKeyView[]> {
    const res = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.ai.keys}`, {
      headers: this.authHeaders(),
    });
    return this.parse<ApiKeyView[]>(res);
  }

  /** Mint a brand-new OpenRouter key. Secret is present on the response, once. */
  async provision(input: ProvisionKeyInput): Promise<ProvisionedKey> {
    const res = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.ai.provisionKey}`, {
      method: 'POST',
      headers: this.authHeaders(true),
      body: JSON.stringify(input),
    });
    return this.parse<ProvisionedKey>(res);
  }

  /** Register an external (bring-your-own) key. */
  async addExternal(input: AddKeyInput): Promise<ApiKeyView> {
    const res = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.ai.keys}`, {
      method: 'POST',
      headers: this.authHeaders(true),
      body: JSON.stringify(input),
    });
    return this.parse<ApiKeyView>(res);
  }

  async revoke(id: string): Promise<void> {
    const res = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.ai.keys}/${id}`, {
      method: 'DELETE',
      headers: this.authHeaders(),
    });
    await this.parse<{ ok: true }>(res);
  }
}

export const keysService = new KeysService();
