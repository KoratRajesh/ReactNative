import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth } from '../auth';

import { activateReadReceipt } from '@api';

import { Logger } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type ActivateReadReceiptAPI = typeof activateReadReceipt;
type ApiParams = Parameters<ActivateReadReceiptAPI>[0];
type ApiReturnType = ReturnType<ActivateReadReceiptAPI>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useActivateChatroomReadReceiptMutation = ({
  onError,

  onSuccess,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatroomId }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await activateReadReceipt({
        chatroomId,
        authToken,
      });
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onMutate: async () => {
      return true;
    },
    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
    },
    onError: (error, data, deletedMessages) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, data, deletedMessages);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useActivateChatroomReadReceiptMutation;
