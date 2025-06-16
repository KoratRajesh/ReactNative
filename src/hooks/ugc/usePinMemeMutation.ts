import { Logger, retryCondition, retryDelayCondition } from '@utils';
// pinMemeOnServer
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { pinMemeOnServer } from '@api';
import { useAuth } from '../auth';

type MemePinApi = typeof pinMemeOnServer;
type ApiParams = Parameters<MemePinApi>[0];
type ApiReturnType = ReturnType<MemePinApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const usePinMemeMutation = ({
  onSuccess,
  onError,
  onMutate,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ payload }) => {
      return await pinMemeOnServer({
        authToken,
        payload,
      });
    },
    onMutate: (data) => {
      if (onMutate) {
        onMutate(data);
      }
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

export default usePinMemeMutation;
