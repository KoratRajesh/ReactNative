import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { deleteAccount } from '@api';
import { useAuth } from '../auth';

type ResetAccount = typeof deleteAccount;
type ApiReturnType = ReturnType<ResetAccount>;
type ApiParams = Parameters<ResetAccount>[0];

type Options = Omit<
  UseMutationOptions<
    Awaited<ApiReturnType>,
    unknown,
    Omit<ApiParams, 'type' | 'authToken'>
  >,
  'mutationFn'
>;
const useDeleteAccountMutation = ({ onError, ...options }: Options) => {
  const token = useAuth((auth) => auth.token);
  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ event, reason, reasonMoreText }) => {
      return await deleteAccount({
        authToken: token,
        event,
        reason,
        reasonMoreText,
      });
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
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

export default useDeleteAccountMutation;
