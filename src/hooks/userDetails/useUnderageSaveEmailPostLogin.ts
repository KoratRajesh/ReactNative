import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { useAuth } from '../auth';
import { saveUnderageEmailPostLogin } from '@api';

type API = typeof saveUnderageEmailPostLogin;
type ApiParams = Parameters<API>[0];
type ApiReturnType = ReturnType<API>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useUnderageSaveEmailPostLogin = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((state) => state.token);
  if (!authToken) {
    throw new Error('Auth token is required');
  }
  const mutation = useMutation({
    mutationFn: async (payload) => {
      return await saveUnderageEmailPostLogin({
        email: payload.email,
        authToken,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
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

  return mutation;
};

export default useUnderageSaveEmailPostLogin;
