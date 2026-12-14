import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/app/layout/app-layout';
import { ProtectedRoute } from '@/app/auth/protected-route';
import { RoleRoute } from '@/app/auth/role-route';
import { LoginPage } from '@/components/auth/login-page';
import { RegisterPage } from '@/components/auth/register-page';
import { AcceptInvitationPage } from '@/components/auth/accept-invitation-page';
import { DashboardPage } from '@/components/dashboard/dashboard-page';
import { OnboardingPage } from '@/components/onboarding/onboarding-page';
import { ResourceManagementPage } from '@/components/resources/resource-management-page';
import { ProfilePage } from '@/components/profile/profile-page';
import { WorkspacesPage } from '@/components/workspaces/workspaces-page';
import { WorkspaceDetailPage } from '@/components/workspaces/workspace-detail-page';
import { ModelsPage } from '@/components/models/models-page';
import { RiskPage } from '@/components/risk/risk-page';
import { OrganizationPage } from '@/components/organization/organization-page';
import { PricingPage } from '@/components/pricing/pricing-page';
import { SettingsPage } from '@/components/settings/settings-page';
import { SandboxesPage } from '@/components/sandboxes/sandboxes-page';
import { GatewayPage } from '@/components/gateway/gateway-page';
import { EvaluationPage } from '@/components/evals/evaluation-page';

/**
 * Route tree:
 *   - public: /login, /register
 *   - authenticated (ProtectedRoute):
 *       · /onboarding — standalone wizard, no shell
 *       · AppLayout shell:
 *           - user-accessible: personal pages and their own sandboxes
 *           - privileged-only (RoleRoute): everything else
 */
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/accept-invitation', element: <AcceptInvitationPage /> },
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
          { path: 'resources', element: <ResourceManagementPage /> },
          { path: 'keys', element: <Navigate to="/resources" replace /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: 'sandboxes', element: <SandboxesPage /> },

          // Privileged-only (admin / dpo).
          {
            element: <RoleRoute />,
            children: [
              { path: 'workspaces', element: <WorkspacesPage /> },
              { path: 'workspaces/:id', element: <WorkspaceDetailPage /> },
              { path: 'users', element: <Navigate to="/workspaces?view=users" replace /> },
              { path: 'models', element: <ModelsPage /> },
              { path: 'evals', element: <EvaluationPage /> },
              { path: 'gateway', element: <GatewayPage /> },
              { path: 'prompts', element: <Navigate to="/risk?view=prompts" replace /> },
              { path: 'risk', element: <RiskPage /> },
              { path: 'insights', element: <Navigate to="/evals#perspectives" replace /> },
              { path: 'organization', element: <OrganizationPage /> },
              { path: 'pricing', element: <PricingPage /> },
              { path: 'settings', element: <SettingsPage /> },
              { path: 'devices', element: <Navigate to="/resources?view=devices" replace /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
