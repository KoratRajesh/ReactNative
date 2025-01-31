import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { updateSyFilters } from '@api';
import { useAuth } from '../auth';

type UpdateSyFilters = typeof updateSyFilters;
type ApiParams = Parameters<UpdateSyFilters>[0];
type ApiReturnType = ReturnType<UpdateSyFilters>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useUpdateSYFilters = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const mutation = useMutation({
    mutationFn: async ({ payload }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await updateSyFilters({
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

export default useUpdateSYFilters;
