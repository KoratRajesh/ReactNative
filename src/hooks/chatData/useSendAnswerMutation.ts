import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth } from '../auth';

import { sendAnswer } from '@api';
import { Logger } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type SendAnswerApi = typeof sendAnswer;
type ApiParams = Parameters<SendAnswerApi>[0];
type ApiReturnType = ReturnType<SendAnswerApi>;

type MutationArgs = {
  chatroomId: ApiParams['chatroomId'];
  answer: ApiParams['answer'];
  messageId: ApiParams['messageId'];
};

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useSendAnswerMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const answerMutation = useMutation({
    mutationFn: ({ chatroomId, answer, messageId }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return sendAnswer({
        authToken,
        answer,
        chatroomId,
        messageId,
      });
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
    onMutate: async ({ chatroomId, messageId, answer }) => {
      if (onMutate) {
        onMutate({ chatroomId, messageId, answer });
      }
      return;
    },
    onError: (error, { chatroomId, messageId, answer }, context) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, { chatroomId, messageId, answer }, context);
      }
    },
  });
  return answerMutation;
};

export default useSendAnswerMutation;
