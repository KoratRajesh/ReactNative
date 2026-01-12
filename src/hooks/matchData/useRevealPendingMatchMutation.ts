import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { Logger, retryCondition, retryDelayCondition } from '@utils';

import { revealPendingMatch } from '@api';
import { useAuth } from '@hooks/auth';

type RevealPendingMatchApi = typeof revealPendingMatch;
type ApiReturnType = ReturnType<RevealPendingMatchApi>;

type MutationArgs = {
  userId: number;
};

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useRevealPendingMatchMutation = ({
  onError,
  onSuccess,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  if (!authToken) {
    throw Error('User not authenticated!');
  }

  const mutation = useMutation({
    mutationFn: async ({ userId }: MutationArgs) => {
      return await revealPendingMatch({ userId });
    },

    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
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

export default useRevealPendingMatchMutation;
