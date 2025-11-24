import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { StartAIBotCallPayload } from '@api/v1/ai-bot/types';
import { startAIBotCall } from '@api';
import { useSignInStatus } from '../auth';

type StartAIBotCallAPI = typeof startAIBotCall;

type ApiReturnType = ReturnType<StartAIBotCallAPI>;

type ApiParams = Omit<Parameters<StartAIBotCallAPI>[0], 'authToken'>;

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
    mutationFn: async (payload: StartAIBotCallPayload) => {
      if (!isSignedIn) {
        throw Error('not auth');
      }
      const result = await startAIBotCall(payload);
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
