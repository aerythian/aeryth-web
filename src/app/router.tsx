import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/app-layout';
import { ProtectedRoute } from '@/shared/routing/protected-route';
import { RoleRoute } from '@/shared/routing/role-route';
import { LoginPage } from '@/features/auth/routes/login-page';
import { RegisterPage } from '@/features/auth/routes/register-page';
import { DashboardPage } from '@/features/dashboard/routes/dashboard-page';
import { OnboardingPage } from '@/features/onboarding/routes/onboarding-page';
import { KeysPage } from '@/features/keys/routes/keys-page';
import { ProfilePage } from '@/features/profile/routes/profile-page';
import { WorkspacesPage } from '@/features/workspaces/routes/workspaces-page';
import { WorkspaceDetailPage } from '@/features/workspaces/routes/workspace-detail-page';
import { UsersPage } from '@/features/users/routes/users-page';
import { UserDetailPage } from '@/features/users/routes/user-detail-page';
import { ModelsPage } from '@/features/models/routes/models-page';
import { PromptsPage } from '@/features/prompts/routes/prompts-page';
import { RiskPage } from '@/features/risk/routes/risk-page';
import { InsightsPage } from '@/features/insights/routes/insights-page';
import { OrganizationPage } from '@/features/organization/routes/organization-page';
import { PricingPage } from '@/features/pricing/routes/pricing-page';
import { SettingsPage } from '@/features/settings/routes/settings-page';

/**
 * Route tree:
 *   - public: /login, /register
 *   - authenticated (ProtectedRoute):
 *       · /onboarding — standalone wizard, no shell
 *       · AppLayout shell:
 *           - user-accessible: /, /keys, /profile
 *           - privileged-only (RoleRoute): everything else
 */
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      // Standalone (no sidebar/header), e.g. the post-register wizard.
      { path: 'onboarding', element: <OnboardingPage /> },
      {
        element: <AppLayout />,
        children: [
          // Accessible to every authenticated role.
          { index: true, element: <DashboardPage /> },
          { path: 'keys', element: <KeysPage /> },
          { path: 'profile', element: <ProfilePage /> },

          // Privileged-only (admin / dpo).
          {
            element: <RoleRoute />,
            children: [
              { path: 'workspaces', element: <WorkspacesPage /> },
              { path: 'workspaces/:id', element: <WorkspaceDetailPage /> },
              { path: 'users', element: <UsersPage /> },
              { path: 'users/:id', element: <UserDetailPage /> },
              { path: 'models', element: <ModelsPage /> },
              { path: 'prompts', element: <PromptsPage /> },
              { path: 'risk', element: <RiskPage /> },
              { path: 'insights', element: <InsightsPage /> },
              { path: 'organization', element: <OrganizationPage /> },
              { path: 'pricing', element: <PricingPage /> },
              { path: 'settings', element: <SettingsPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
