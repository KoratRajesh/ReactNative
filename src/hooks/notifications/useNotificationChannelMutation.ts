import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { sendChannelPermissionStatus } from '@api';
import { useAuth } from '../auth';

type ChannelPermissionAPI = typeof sendChannelPermissionStatus;
type ApiParams = Parameters<ChannelPermissionAPI>[0];
type ApiReturnType = ReturnType<ChannelPermissionAPI>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useNotificationChannelMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ channelPermissions }) => {
      return await sendChannelPermissionStatus({
        authToken,
        channelPermissions,
      });
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data, payload, context) => {
      if (onSuccess) {
        onSuccess(data, payload, context);
      }
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    ...options,
  });
  return mutation;
};

export default useNotificationChannelMutation;
