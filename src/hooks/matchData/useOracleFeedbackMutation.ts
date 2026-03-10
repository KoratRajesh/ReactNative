import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { updateOracleFeedback } from '@api';
import { useSignInStatus } from '../auth';
import { UpdateOracleFeedbackPayload } from '@api/v1/matches/types';

type UpdateOracleFeedbackAPI = typeof updateOracleFeedback;

type ApiReturnType = ReturnType<UpdateOracleFeedbackAPI>;

type ApiParams = Omit<Parameters<UpdateOracleFeedbackAPI>[0], 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, ApiParams>,
  'mutationFn'
>;
const useOracleFeedbackMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const { isSignedIn } = useSignInStatus();
  const mutation = useMutation({
    mutationFn: async (payload: UpdateOracleFeedbackPayload) => {
      if (!isSignedIn) {
        throw Error('not auth');
      }
      const result = await updateOracleFeedback(payload);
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
export default useOracleFeedbackMutation;
