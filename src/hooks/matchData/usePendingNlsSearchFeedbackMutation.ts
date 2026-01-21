import { updateUserFeedbackOnPendingNlsSearchResult } from '@api';
import { useAuth } from '@hooks/auth';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { Logger, retryCondition, retryDelayCondition } from '@utils';

type PendingNlsSearchFeedbackApi =
  typeof updateUserFeedbackOnPendingNlsSearchResult;
type ApiParams = Parameters<PendingNlsSearchFeedbackApi>[0];
type ApiReturnType = ReturnType<PendingNlsSearchFeedbackApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const usePendingNlsSearchFeedbackMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ payload }) => {
      return await updateUserFeedbackOnPendingNlsSearchResult({
        authToken,
        payload,
      });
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

export default usePendingNlsSearchFeedbackMutation;
