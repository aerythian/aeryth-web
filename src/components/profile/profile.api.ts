import { API_CONFIG } from '@/app/api/endpoints';
import { authStore } from '@/app/auth/auth-store';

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

class ProfileService {
  private authHeaders(json = false): HeadersInit {
    const token = authStore.getToken();
    return {
      ...(json ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  private async request<T>(path: string, init?: RequestInit & { json?: boolean }): Promise<T> {
    const res = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      ...init,
      headers: { ...this.authHeaders(init?.json), ...(init?.headers ?? {}) },
    });
    if (!res.ok) {
      let message = `${res.status} ${res.statusText}`;
      try {
        const body = await res.json();
        if (body?.message) message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
      } catch {
        // non-JSON error body — keep status text
      }
      throw new Error(message);
    }
    return res.json() as Promise<T>;
  }

  async getProfile(): Promise<Profile> {
    return this.request<Profile>(API_CONFIG.endpoints.users.profile);
  }

  async updateProfile(input: UpdateProfileInput): Promise<Profile> {
    return this.request<Profile>(API_CONFIG.endpoints.users.profile, {
      method: 'PATCH',
      json: true,
      body: JSON.stringify(input),
    });
  }
}

export const profileService = new ProfileService();
