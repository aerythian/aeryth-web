import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { profileService, type Profile, type UpdateProfileInput } from '../services/profile.service';
import { authService } from '../services/auth.service';

const QK = { profile: ['user', 'profile'] as const };

export function useProfile() {
  return useQuery({ queryKey: QK.profile, queryFn: () => profileService.getProfile(), staleTime: 30_000 });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => profileService.updateProfile(input),
    onSuccess: (profile: Profile) => {
      qc.setQueryData(QK.profile, profile);
      // Keep the cached user (header/avatar) in sync with the fresh names.
      const cached = authService.getUser();
      if (cached) {
        authService.setUser({
          ...cached,
          firstName: profile.firstName ?? '',
          lastName: profile.lastName ?? '',
        });
      }
    },
  });
}
