import { apiClient } from './client';
import { endpoints } from './endpoints';

export type Connector = { id: string; label: string; region: 'eu' | 'global'; private: boolean; ready: boolean; keyEnv?: string };
export type GatewayTarget = { connector: string; model: string };
export type GatewayRoute = { alias: string; targets: GatewayTarget[]; euOnly: boolean; privateOnly: boolean };
export type GatewayKey = { id: string; label: string; prefix: string; createdAt: string; revokedAt: string | null };
type GatewayConfiguration = { connectors: Connector[]; routes: GatewayRoute[]; keys: GatewayKey[] };
export type GatewayOutcome = 'allowed' | 'rerouted' | 'blocked' | 'failed';
export type GatewayActivityReport = {
  requests: number;
  people: number;
  rerouted: number;
  blocked: number;
  failed: number;
  daily: ({ day: string } & Record<GatewayOutcome, number>)[];
  targets: { connector: string; model: string; requests: number; people: number }[];
  recent: { id: string; alias: string; outcome: GatewayOutcome; connector: string | null; model: string | null; status: number; latencyMs: number; createdAt: string }[];
};

export type GatewayRequest = { alias: string; prompt: string; image?: string; maxTokens?: number; euOnly: boolean; privateOnly: boolean };

export const gatewayService = {
  configuration: () => apiClient.get<GatewayConfiguration>(endpoints.gateway),
  activity: (days: number) => apiClient.get<GatewayActivityReport>(`${endpoints.gateway}/activity`, { params: { days } }),
  saveRoute: (route: GatewayRoute) => apiClient.put<GatewayRoute>(`${endpoints.gateway}/routes`, route),
  removeRoute: (alias: string) => apiClient.delete<void>(`${endpoints.gateway}/routes/${encodeURIComponent(alias)}`),
  createKey: (label: string) => apiClient.post<{ id: string; secret: string }>(`${endpoints.gateway}/keys`, { label }),
  revokeKey: (id: string) => apiClient.delete<void>(`${endpoints.gateway}/keys/${id}`),
  async complete({ alias, prompt, image, maxTokens, euOnly, privateOnly }: GatewayRequest) {
    const response = await apiClient.postResponse(`${endpoints.gateway}/chat/completions`, {
      model: alias,
      ...(maxTokens && { max_tokens: maxTokens }),
      messages: [{ role: 'user', content: image ? [
        { type: 'text', text: prompt }, { type: 'image_url', image_url: { url: image } },
      ] : prompt }],
    }, { headers: { ...(euOnly && { 'X-Aeryth-Residency': 'eu' }), ...(privateOnly && { 'X-Aeryth-Sensitivity': 'sensitive' }) } });
    const body = await response.json() as { choices?: { message?: { content?: string | { text?: string }[] } }[]; usage?: { total_tokens?: number } };
    const content = body.choices?.[0]?.message?.content;
    return {
      text: typeof content === 'string' ? content : (content ?? []).map((part) => part.text ?? '').join(''),
      tokens: body.usage?.total_tokens,
      connector: response.headers.get('x-aeryth-connector'),
      model: response.headers.get('x-aeryth-model'),
      requestId: response.headers.get('x-aeryth-request-id'),
    };
  },
};
