import { apiClient } from '@/app/api/client';
import { endpoints } from '@/app/api/endpoints';

/** Current-user profile, as returned by GET /api/user/profile (User entity sans password). */
export interface Profile {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  employeeId: string | null;
  orgId: string | null;
  department: string | null;
  position: string | null;
  metadata: Record<string, unknown> | null;
  role: 'user' | 'admin' | 'dpo';
  createdAt: string;
  updatedAt: string;
}

/** Fields the backend PATCH /api/user/profile accepts (UpdateProfileDto). */
export interface UpdateProfileInput {
  firstName?: string;
  lastName?: string;
  employeeId?: string;
  department?: string;
  position?: string;
}

export const profileService = {
  getProfile: () => apiClient.get<Profile>(endpoints.users.profile),

  updateProfile: (input: UpdateProfileInput) =>
    apiClient.patch<Profile>(endpoints.users.profile, input),
};
