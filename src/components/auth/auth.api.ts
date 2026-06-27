import { apiClient } from '@/shared/api/client';
import { endpoints } from '@/shared/api/endpoints';
import type { AuthUser } from '@/shared/auth/auth-store';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  message: string;
  user: AuthUser;
  token: string;
}

export const authApi = {
  login: (credentials: LoginCredentials) =>
    apiClient.post<AuthResponse>(endpoints.auth.login, credentials, { anonymous: true }),

  register: (data: RegisterData) =>
    apiClient.post<AuthResponse>(endpoints.auth.register, data, { anonymous: true }),

  logout: () => apiClient.post<void>(endpoints.auth.logout),

  me: () => apiClient.get<AuthUser>(endpoints.auth.me),
};
