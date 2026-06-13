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
      mode: '/api/analytics/mode',
      events: '/api/analytics/events',
    },
    users: {
      profile: '/api/user/profile',
    },
    dashboard: {
      stats: '/api/dashboard/stats',
      usage: '/api/dashboard/usage',
      models: '/api/dashboard/models',
      topUsers: '/api/dashboard/top-users',
    },
  },
};
