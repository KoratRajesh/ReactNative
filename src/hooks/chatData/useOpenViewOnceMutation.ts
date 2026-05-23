import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { Logger, retryCondition, retryDelayCondition } from '@utils';

import { openViewOnce } from '@api';
import { useAuth } from '../auth';

type OpenViewOnceAPI = typeof openViewOnce;
type ApiParams = Parameters<OpenViewOnceAPI>[0];
type ApiReturnType = ReturnType<OpenViewOnceAPI>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, unknown>,
  'mutationFn'
>;

const useOpenViewOnceMutation = ({ onError, ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const openViewOnceMutation = useMutation({
    mutationFn: async ({ chatroomId, messageId }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await openViewOnce({
        chatroomId,
        messageId,
        authToken,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error, data, context) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, data, context);
      }
    },
    ...options,
  });

  return openViewOnceMutation;
};

export default useOpenViewOnceMutation;
