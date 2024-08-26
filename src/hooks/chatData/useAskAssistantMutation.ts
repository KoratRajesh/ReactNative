import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import Constants from 'expo-constants';
import { Logger } from '@utils';
import { sendAssistantQuestion } from '@api';
import { useAuth } from '../auth';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type SendAssistantQuestion = typeof sendAssistantQuestion;
type ApiParams = Parameters<SendAssistantQuestion>[0];
type ApiReturnType = ReturnType<SendAssistantQuestion>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<
    Awaited<ApiReturnType>,
    unknown,
    MutationArgs,
    ApiReturnType
  >,
  'mutationFn'
>;

const useGenerateAIFlirtMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const chatMessageMutation = useMutation({
    mutationFn: async ({
      chatroomId,

      otherUserId,
      content,
      previousMessages,

      sessionId,
    }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await sendAssistantQuestion({
        authToken,
        chatroomId,

        otherUserId,
        content,
        previousMessages,
        sessionId,
      });
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onMutate: async (variables) => {
      if (onMutate) onMutate(variables);
    },
    onError: async (
      error,
      { chatroomId, otherUserId, previousMessages, content, sessionId }
    ) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(
          error,
          {
            chatroomId,

            otherUserId,
            previousMessages,
            content,
            sessionId,
          },
          undefined
        );
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useGenerateAIFlirtMutation;
