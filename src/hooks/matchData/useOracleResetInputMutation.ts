import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { resetOracleInputs } from '@api';
import { useAuth } from '@hooks/auth';

type ResetOracleInputsAPI = typeof resetOracleInputs;
type ApiReturnType = ReturnType<ResetOracleInputsAPI>;

interface MutationArgs {}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useOracleResetInputMutation = ({ onError, ...options }: Options) => {
  const token = useAuth((auth) => auth.token);
  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async () => {
      return await resetOracleInputs();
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

export default useOracleResetInputMutation;
