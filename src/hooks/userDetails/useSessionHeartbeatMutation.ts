import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { sendSessionHeartbeatMap } from '@api';
import { useAuth } from '../auth';
import { Logger } from '@utils';

type Api = typeof sendSessionHeartbeatMap;
type ApiParams = Parameters<Api>[0];
type ApiReturnType = ReturnType<Api>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useSessionHeartbeatMutation = (options: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const mutation = useMutation({
    mutationFn: async (params) => {
      if (!authToken) {
        throw Error('not auth');
      }

      return await sendSessionHeartbeatMap({
        authToken,
        ...params,
      });
    },
    onError(error: Error) {
      Logger.error({ error: error as Error });
    },
    ...options,
  });

  return mutation;
};

export default useSessionHeartbeatMutation;
