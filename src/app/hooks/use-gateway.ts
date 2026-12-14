import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { gatewayService } from '@/app/api/gateway';
import { useCurrentUser } from '@/app/auth/use-current-user';

export function useGateway(days: number) {
  const { user, isPrivileged } = useCurrentUser();
  const cache = useQueryClient();
  const configurationKey = ['gateway', user?.id, 'configuration'];
  const activityKey = ['gateway', user?.id, 'activity'];
  const refreshConfig = () => cache.invalidateQueries({ queryKey: configurationKey });
  const configuration = useQuery({ queryKey: configurationKey, queryFn: gatewayService.configuration, enabled: isPrivileged });
  const activity = useQuery({ queryKey: [...activityKey, days], queryFn: () => gatewayService.activity(days), enabled: isPrivileged, refetchInterval: 15_000 });
  const saveRoute = useMutation({ mutationFn: gatewayService.saveRoute, onSuccess: refreshConfig });
  const removeRoute = useMutation({ mutationFn: gatewayService.removeRoute, onSuccess: refreshConfig });
  const createKey = useMutation({ mutationFn: gatewayService.createKey, onSuccess: refreshConfig, gcTime: 0 });
  const revokeKey = useMutation({ mutationFn: gatewayService.revokeKey, onSuccess: refreshConfig });
  const completion = useMutation({ mutationFn: gatewayService.complete, onSettled: () => cache.invalidateQueries({ queryKey: activityKey }) });
  return { configuration, activity, saveRoute, removeRoute, createKey, revokeKey, completion };
}
