import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { sendRatingReviewData } from '@api';
import { useAuth } from '@hooks/auth';

type MemeShareApi = typeof sendRatingReviewData;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useRatingReviewMutation = ({ onError, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const mutation = useMutation({
    mutationFn: async ({ reason, reasonMoreText, status }) => {
      if (!authToken) throw new Error('User not authenticated');
      return sendRatingReviewData({
        authToken,
        reason,
        reasonMoreText,
        status,
      });
    },
    onSuccess: () => {
      return true;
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

export default useRatingReviewMutation;
