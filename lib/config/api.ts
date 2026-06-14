export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
  endpoints: {
    auth: {
      register: '/api/auth/register',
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
      riskTimeseries: '/api/analytics/risk/timeseries',
      promptUsers: '/api/analytics/prompt-users',
      promptCategories: '/api/analytics/prompt-categories',
      mode: '/api/analytics/mode',
      events: '/api/analytics/events',
    },
    content: {
      search: '/api/content/search',
    },
    users: {
      profile: '/api/user/profile',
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
      ingestKeys: '/api/keys', // ingestion keys (DELETE /:id revokes)
    },
  },
};

/** Base host the ingestion proxy POSTs events to. Used to render copy-paste install commands. */
export const INGEST_HOST = process.env.NEXT_PUBLIC_INGEST_HOST || 'ingest.aery.dev';
