import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/shared/layout/app-layout';
import { ProtectedRoute } from '@/shared/routing/protected-route';
import { RoleRoute } from '@/shared/routing/role-route';
import { LoginPage } from '@/features/auth/routes/login-page';
import { RegisterPage } from '@/features/auth/routes/register-page';
import { DashboardPage } from '@/features/dashboard/routes/dashboard-page';
import { StubPage } from '@/features/_stubs/stub-page';

/**
 * Route tree:
 *   - public: /login, /register
 *   - authenticated (ProtectedRoute → AppLayout shell):
 *       · user-accessible: /, /keys, /profile, /onboarding
 *       · privileged-only (RoleRoute): everything else
 *
 * Pages still showing <StubPage> are ported in the page-migration pass.
 */
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          // Accessible to every authenticated role.
          { index: true, element: <DashboardPage /> },
          { path: 'keys', element: <StubPage title="API Keys" /> },
          { path: 'profile', element: <StubPage title="Profile" /> },
          { path: 'onboarding', element: <StubPage title="Onboarding" /> },

          // Privileged-only (admin / dpo).
          {
            element: <RoleRoute />,
            children: [
              { path: 'workspaces', element: <StubPage title="Workspaces" /> },
              { path: 'workspaces/:id', element: <StubPage title="Workspace" /> },
              { path: 'users', element: <StubPage title="Users" /> },
              { path: 'users/:id', element: <StubPage title="User" /> },
              { path: 'models', element: <StubPage title="Models" /> },
              { path: 'prompts', element: <StubPage title="Prompts" /> },
              { path: 'risk', element: <StubPage title="Risk" /> },
              { path: 'insights', element: <StubPage title="Insights" /> },
              { path: 'organization', element: <StubPage title="Organization" /> },
              { path: 'pricing', element: <StubPage title="Pricing" /> },
              { path: 'settings', element: <StubPage title="Settings" /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
