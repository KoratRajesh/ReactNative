import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { SendAIBotCallFeedbackPayload } from '@api/v1/ai-bot/types';
import { sendAIBotCallFeedback } from '@api';
import { useSignInStatus } from '../auth';

type SendAIBotCallFeedbackAPI = typeof sendAIBotCallFeedback;

type ApiReturnType = ReturnType<SendAIBotCallFeedbackAPI>;

type ApiParams = Omit<Parameters<SendAIBotCallFeedbackAPI>[0], 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, ApiParams>,
  'mutationFn'
>;
const useStartAIBotCallMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const { isSignedIn } = useSignInStatus();
  const mutation = useMutation({
    mutationFn: async (payload: SendAIBotCallFeedbackPayload) => {
      if (!isSignedIn) {
        throw Error('not auth');
      }
      const result = await sendAIBotCallFeedback(payload);
      if (!result) {
        throw Error('failed to end call');
      }
      return result;
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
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
export default useStartAIBotCallMutation;
