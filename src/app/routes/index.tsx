import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/app/layout/app-layout';
import { ProtectedRoute } from '@/app/auth/protected-route';
import { RoleRoute } from '@/app/auth/role-route';
import { LoginPage } from '@/components/auth/login-page';
import { RegisterPage } from '@/components/auth/register-page';
import { AcceptInvitationPage } from '@/components/auth/accept-invitation-page';
import { DashboardPage } from '@/components/dashboard/dashboard-page';
import { OnboardingPage } from '@/components/onboarding/onboarding-page';
import { KeysPage } from '@/components/keys/keys-page';
import { ProfilePage } from '@/components/profile/profile-page';
import { WorkspacesPage } from '@/components/workspaces/workspaces-page';
import { WorkspaceDetailPage } from '@/components/workspaces/workspace-detail-page';
import { UsersPage } from '@/components/users/users-page';
import { ModelsPage } from '@/components/models/models-page';
import { PromptsPage } from '@/components/prompts/prompts-page';
import { RiskPage } from '@/components/risk/risk-page';
import { InsightsPage } from '@/components/insights/insights-page';
import { OrganizationPage } from '@/components/organization/organization-page';
import { PricingPage } from '@/components/pricing/pricing-page';
import { SettingsPage } from '@/components/settings/settings-page';
import { DevicesPage } from '@/components/devices/devices-page';
import { LandingPage } from '@/components/landing/landing-page';

/**
 * Route tree:
 *   - public: /, /login, /register
 *   - authenticated (ProtectedRoute):
 *       · /app/onboarding — standalone wizard, no shell
 *       · AppLayout shell at /app:
 *           - user-accessible: /app, /app/keys, /app/profile
 *           - privileged-only (RoleRoute): everything else
 */
export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/accept-invitation', element: <AcceptInvitationPage /> },
  {
    path: '/app',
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
              { path: 'models', element: <ModelsPage /> },
              { path: 'prompts', element: <PromptsPage /> },
              { path: 'risk', element: <RiskPage /> },
              { path: 'insights', element: <InsightsPage /> },
              { path: 'organization', element: <OrganizationPage /> },
              { path: 'pricing', element: <PricingPage /> },
              { path: 'settings', element: <SettingsPage /> },
              { path: 'devices', element: <DevicesPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
