import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { sandboxService } from '@/app/api/sandboxes';
import { useCurrentUser } from '@/app/auth/use-current-user';

export function useSandboxes() {
  const { user } = useCurrentUser();
  const cache = useQueryClient();
  const key = ['sandbox', user?.id, 'list'];
  const refresh = () => cache.invalidateQueries({ queryKey: ['sandbox', user?.id] });
  const list = useQuery({
    queryKey: key, queryFn: sandboxService.list, enabled: Boolean(user),
    refetchInterval: (query) => query.state.data?.environments.some(({ latestRun }) => latestRun?.state === 'running' || latestRun?.state === 'starting') ? 1000 : false,
  });
  const create = useMutation({ mutationFn: (args: Parameters<typeof sandboxService.create>) => sandboxService.create(...args), onSuccess: refresh });
  const configure = useMutation({ mutationFn: (args: Parameters<typeof sandboxService.configure>) => sandboxService.configure(...args), onSuccess: refresh });
  const setSecret = useMutation({ mutationFn: (args: Parameters<typeof sandboxService.setSecret>) => sandboxService.setSecret(...args), onSuccess: refresh, gcTime: 0 });
  const removeSecret = useMutation({ mutationFn: (args: Parameters<typeof sandboxService.removeSecret>) => sandboxService.removeSecret(...args), onSuccess: refresh });
  const start = useMutation({ mutationFn: (args: Parameters<typeof sandboxService.start>) => sandboxService.start(...args), onSettled: refresh });
  const stop = useMutation({ mutationFn: sandboxService.stop, onSettled: refresh });
  return { list, create, configure, setSecret, removeSecret, start, stop };
}

export function useSandboxHistory(id: string, active: boolean) {
  const { user } = useCurrentUser();
  return useQuery({ queryKey: ['sandbox', user?.id, 'runs', id], queryFn: () => sandboxService.history(id), enabled: Boolean(user), refetchInterval: active ? 1000 : false });
}
