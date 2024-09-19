import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { sendFeedback } from '@api';
import { useAuth } from '@hooks/auth';

type SendFeedbackAPI = typeof sendFeedback;

type ApiReturnType = ReturnType<SendFeedbackAPI>;

type ApiParams = Omit<Parameters<SendFeedbackAPI>[0], 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, ApiParams>,
  'mutationFn'
>;
const useAIMessageFeedbackMutation = ({ onError, ...options }: Options) => {
  const token = useAuth((auth) => auth.token);

  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ chatroomId, feedbackText, messageId }) => {
      return await sendFeedback({
        authToken: token,
        chatroomId,
        feedbackText,
        messageId,
      });
    },
    onSuccess: (data) => {
      return data;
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

export default useAIMessageFeedbackMutation;
