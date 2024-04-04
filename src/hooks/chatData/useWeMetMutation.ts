import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth } from '../auth';

import { Logger } from '@utils';

import { sendWeMetState } from '@api';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type SendWeMetState = typeof sendWeMetState;
type ApiParams = Parameters<SendWeMetState>[0];
type ApiReturnType = ReturnType<SendWeMetState>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useWeMetMutation = ({ onError, onMutate, ...options }: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatroomId, action, wouldLikeToSeeAgain, source }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await sendWeMetState({
        chatroomId,
        authToken,
        action,
        wouldLikeToSeeAgain,
        source,
      });
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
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

  return chatMessageMutation;
};

export default useWeMetMutation;
