import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { submitHandleName } from '@api';
import { useAuth } from '../auth';

type SubmitHandleName = typeof submitHandleName;
type ApiParams = Parameters<SubmitHandleName>[0];
type ApiReturnType = ReturnType<SubmitHandleName>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useSubmitHandleNameMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const submitHandleName = useMutation({
    mutationFn: async ({ handleName }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await submitHandleName({
        authToken,
        handleName,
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

  return submitHandleName;
};

export default useSubmitHandleNameMutation;
