import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { Logger, retryCondition, retryDelayCondition } from '@utils';

import { requestOracleResetInputs } from '@api';
import { useAuth } from '@hooks/auth';

type RequestNotifyMeApi = typeof requestOracleResetInputs;
type ApiReturnType = ReturnType<RequestNotifyMeApi>;

type MutationArgs = void;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useOracleResetInputMutation = ({
  onError,
  onSuccess,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('User not authenticated!');
  }
  const mutation = useMutation({
    mutationFn: async () => {
      return await requestOracleResetInputs({ authToken });
    },
    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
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

export default useOracleResetInputMutation;
