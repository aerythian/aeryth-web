import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authStore } from '@/app/auth/auth-store';
import {
  authApi,
  type AcceptInvitationData,
  type LoginCredentials,
  type RegisterData,
} from '@/app/api/auth';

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
      // Token is set as an httpOnly cookie by the backend; we only cache the user.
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
      // Token is set as an httpOnly cookie by the backend; we only cache the user.
      authStore.setUser(data.user);
      // New accounts land in onboarding.
      navigate('/onboarding', { replace: true });
    },
  });
}

export function useAcceptInvitation() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: AcceptInvitationData) => authApi.acceptInvitation(data),
    onSuccess: (data) => {
      authStore.setUser(data.user);
      navigate('/', { replace: true });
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
