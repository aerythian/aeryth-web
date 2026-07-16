import { apiClient } from '@/app/api/client';
import { endpoints } from '@/app/api/endpoints';
import type { AuthUser } from '@/app/auth/auth-store';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  organizationName: string;
  organizationIdentifier: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AcceptInvitationData {
  token: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  message: string;
  user: AuthUser;
}

export const authApi = {
  login: (credentials: LoginCredentials) =>
    apiClient.post<AuthResponse>(endpoints.auth.login, credentials, { anonymous: true }),

  register: (data: RegisterData) =>
    apiClient.post<AuthResponse>(endpoints.auth.register, data, { anonymous: true }),

  acceptInvitation: (data: AcceptInvitationData) =>
    apiClient.post<AuthResponse>(endpoints.auth.acceptInvitation, data, { anonymous: true }),

  logout: () => apiClient.post<void>(endpoints.auth.logout),

  me: () => apiClient.get<AuthUser>(endpoints.auth.me),
};
