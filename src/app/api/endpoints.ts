/** Backend base URL + endpoint paths. Single source of truth for all API calls. */
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

/** Base host the ingestion proxy POSTs events to (rendered in copy-paste install commands). */
export const INGEST_HOST = import.meta.env.VITE_INGEST_HOST ?? 'ingest.aeryth.dev';

export const endpoints = {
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
    recommendations: '/api/ai/insights/recommendations',
  },
  org: {
    account: '/api/accounts',
    workspaces: '/api/workspaces',
    members: '/api/members',
    ingestKeys: '/api/keys',
  },
} as const;
