import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { EndAIBotCallPayload } from '@api/v1/ai-bot/types';
import { endAIBotCall } from '@api';
import { useSignInStatus } from '../auth';

type EndAIBotCallAPI = typeof endAIBotCall;

type ApiReturnType = ReturnType<EndAIBotCallAPI>;

type ApiParams = Omit<Parameters<EndAIBotCallAPI>[0], 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, ApiParams>,
  'mutationFn'
>;
const useCreateaiBotV2ChatroomMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const { isSignedIn } = useSignInStatus();
  const mutation = useMutation({
    mutationFn: async (payload: EndAIBotCallPayload) => {
      if (!isSignedIn) {
        throw Error('not auth');
      }
      const result = await endAIBotCall(payload);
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
export default useCreateaiBotV2ChatroomMutation;
