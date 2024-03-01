import { deleteAccount } from '@api';
import { useAuth } from '../auth';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Logger } from '@utils';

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
    retry: 3,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useDeleteAccountMutation;
