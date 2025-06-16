import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { postLocationData } from '@api';
import { useAuth } from '../auth';

type LocationApi = typeof postLocationData;
type ApiParams = Parameters<LocationApi>[0];
type ApiReturnType = ReturnType<LocationApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useLocationDataMutation = ({ onError, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const clearAuthData = useAuth((auth) => auth.clearAuthData);

  if (!authToken) {
    throw Error('not auth');
  }

  const mutation = useMutation({
    mutationFn: async ({ payload }) => {
      if (!authToken) return;
      return await postLocationData({
        authToken,
        payload,
      });
    },

    onError(error: Error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      if (error.message === 'Unauthorized') {
        clearAuthData();
      }
      Logger.error({ error: error as Error });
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

export default useLocationDataMutation;
