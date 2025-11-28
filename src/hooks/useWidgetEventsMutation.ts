import { EVENT_NAME, sendEvent } from '@api/utils';
import { useAuth } from './auth';
import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
type MemeDeleteApi = typeof sendEvent;
type ApiParams = Parameters<MemeDeleteApi>[0];
type ApiReturnType = ReturnType<MemeDeleteApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;
type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useWidgetEventsMutation = ({
  onError,
  onSuccess,
  onMutate,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const mutation = useMutation({
    mutationFn: async ({
      eventName,
      otherUserId = null,
    }: {
      eventName: EVENT_NAME;
      otherUserId?: number | null;
    }) => {
      if (!authToken) {
        throw Error('not auth');
      }
      const response = await sendEvent({ eventName, otherUserId });
      return response;
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: (variables) => {
      if (onMutate) {
        onMutate(variables);
      }
    },
    ...options,
  });

  return mutation;
};

export default useWidgetEventsMutation;
