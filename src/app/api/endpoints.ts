/** Backend base URL + endpoint paths. Single source of truth for all API calls. */

/**
 * Resolved at container start, not at build time: docker/40-runtime-config.sh
 * rewrites /config.js from $API_URL, so a single image can serve any
 * environment. VITE_API_URL remains the dev-server path, where no entrypoint
 * runs, and localhost is the last resort.
 *
 * Empty values count as absent. A bare `??` would accept '', which collapses
 * every call to a same-origin relative path — those 404 against the static
 * server without ever reaching the backend, and without a console error.
 */
function resolveApiBaseUrl(): string {
  const runtime = window.__AERYTH_CONFIG__?.API_URL?.trim();
  if (runtime) return runtime;

  const buildTime = import.meta.env.VITE_API_URL?.trim();
  if (buildTime) return buildTime;

  return 'http://localhost:3000';
}

export const API_BASE_URL = resolveApiBaseUrl();

/** Base host the ingestion proxy POSTs events to (rendered in copy-paste install commands). */
export const INGEST_HOST = import.meta.env.VITE_INGEST_HOST ?? 'ingest.aeryth.dev';

export const endpoints = {
  gateway: '/api/gateway',
  sandboxes: '/api/sandboxes',
  auth: {
    register: '/api/auth/register',
    acceptInvitation: '/api/auth/accept-invitation',
    login: '/api/auth/login',
    logout: '/api/auth/logout',
    me: '/api/auth/me',
  },
  analytics: {
    summary: '/api/analytics/summary',
    timeseries: '/api/analytics/timeseries',
    users: '/api/analytics/users',
    toolStatus: '/api/analytics/tool-status',
    models: '/api/analytics/models',
    modelsTimeseries: '/api/analytics/models/timeseries',
    evaluation: '/api/analytics/evaluation',
    riskSummary: '/api/analytics/risk/summary',
    riskShadowHosts: '/api/analytics/risk/shadow-hosts',
    riskShadowUsers: '/api/analytics/risk/shadow-users',
    riskByProvider: '/api/analytics/risk/by-provider',
    riskByModel: '/api/analytics/risk/by-model',
    riskTimeseries: '/api/analytics/risk/timeseries',
    promptUsers: '/api/analytics/prompt-users',
    promptCategories: '/api/analytics/prompt-categories',
    processingPolicy: '/api/analytics/processing-policy',
    mode: '/api/analytics/mode',
    events: '/api/analytics/events',
  },
  content: {
    search: '/api/content/search',
  },
  catalog: {
    providers: '/api/catalog/providers',
    models: '/api/catalog/models',
  },
  users: {
    profile: '/api/user/profile',
  },
  devices: {
    list: '/api/devices',
    keys: '/api/devices/keys',
  },
  ai: {
    keys: '/api/ai/keys',
    provisionKey: '/api/ai/keys/provision',
    chat: '/api/ai/insights/chat',
    dashboardChat: '/api/ai/dashboard/chat',
    dashboardChatStream: '/api/ai/dashboard/chat/stream',
    recommendations: '/api/ai/insights/recommendations',
  },
  org: {
    account: '/api/accounts',
    workspaces: '/api/workspaces',
    members: '/api/members',
    ingestKeys: '/api/keys',
  },
} as const;
