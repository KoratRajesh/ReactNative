import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { updateIOSNotificationPreferences } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';

type Api = typeof updateIOSNotificationPreferences;
type ApiParams = Parameters<Api>[0];
type ApiReturnType = ReturnType<Api>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useUpdateCommunityNotification = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ payload }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await updateIOSNotificationPreferences({
        authToken,
        payload,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async (variables) => {
      queryClient.setQueryData(QueryKeyGenerator.CommunityNotifications(), {
        ...variables.payload,
      });

      if (onMutate) {
        onMutate(variables);
      }

      return true;
    },
    onError: (error, data, deletedMessages) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, data, deletedMessages);
      }
    },
    ...options,
  });

  return mutation;
};

export default useUpdateCommunityNotification;
