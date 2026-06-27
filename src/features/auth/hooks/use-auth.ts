import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authStore, type AuthUser } from '@/shared/auth/auth-store';
import { authApi, type LoginCredentials, type RegisterData } from '../api/auth.api';

export type Role = 'user' | 'admin' | 'dpo';

/**
 * Current signed-in user + role helpers, read from the cached auth user.
 * RBAC: admin and dpo are equivalent (full access). A regular `user` only gets
 * the dashboard (their own data), profile and API keys.
 */
export function useCurrentUser() {
  const [user] = useState<AuthUser | null>(() => authStore.getUser());

  const role = (user?.role?.toLowerCase() as Role | undefined) ?? undefined;
  const isPrivileged = role === 'admin' || role === 'dpo';
  const isUser = role === 'user';

  return { user, role, isPrivileged, isUser };
}

/** Resolve the post-auth destination from the ?redirect param (default home). */
function useRedirectTarget() {
  const [searchParams] = useSearchParams();
  return () => {
    const redirect = searchParams.get('redirect');
    return redirect ? decodeURIComponent(redirect) : '/';
  };
}

export function useLogin() {
  const navigate = useNavigate();
  const getTarget = useRedirectTarget();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authApi.login(credentials),
    onSuccess: (data) => {
      authStore.setToken(data.token);
      authStore.setUser(data.user);
      navigate(getTarget(), { replace: true });
    },
  });
}

export function useRegister() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: RegisterData) => authApi.register(data),
    onSuccess: (data) => {
      authStore.setToken(data.token);
      authStore.setUser(data.user);
      // New accounts land in onboarding.
      navigate('/onboarding', { replace: true });
    },
  });
}

export function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    // Clear local state regardless of the network result.
    onSettled: () => {
      authStore.clear();
      queryClient.clear();
      navigate('/login', { replace: true });
    },
  });
}
