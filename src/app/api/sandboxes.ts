import { apiClient } from './client';
import { endpoints } from './endpoints';

export type SandboxRuntime = 'python' | 'node';
export type SandboxConfig = { cpu: number; memory: number; timeout: number; network: 'offline' | 'gateway' };
export type SandboxState = 'starting' | 'running' | 'completed' | 'failed' | 'stopped' | 'timed-out';
export type SandboxRun = { id: string; state: SandboxState; output: string; exitCode: number | null; createdAt: string; finishedAt: string | null };
export type Sandbox = { id: string; name: string; runtime: SandboxRuntime; config: SandboxConfig; secrets: string[]; latestRun: SandboxRun | null };
type SandboxList = { runnerEnabled: boolean; environments: Sandbox[]; modelAliases: string[] };

export const sandboxService = {
  list: () => apiClient.get<SandboxList>(endpoints.sandboxes),
  create: (name: string, runtime: SandboxRuntime) => apiClient.post<{ id: string }>(endpoints.sandboxes, { name, runtime }),
  configure: (id: string, config: SandboxConfig) => apiClient.put<void>(`${endpoints.sandboxes}/${id}/config`, config),
  setSecret: (id: string, name: string, value: string) => apiClient.put<void>(`${endpoints.sandboxes}/${id}/secrets`, { name, value }),
  removeSecret: (id: string, name: string) => apiClient.delete<void>(`${endpoints.sandboxes}/${id}/secrets/${encodeURIComponent(name)}`),
  history: (id: string) => apiClient.get<SandboxRun[]>(`${endpoints.sandboxes}/${id}/runs`),
  start: (id: string, code: string, routeAlias?: string) => apiClient.post<SandboxRun>(`${endpoints.sandboxes}/${id}/runs`, { code, routeAlias }),
  stop: (id: string) => apiClient.delete<SandboxRun>(`${endpoints.sandboxes}/${id}/runs/active`),
};
