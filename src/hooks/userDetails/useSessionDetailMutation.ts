import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { sendSessionDetailMap } from '@api';
import { Logger } from '@utils';
import { useAuth } from '../auth';

type Api = typeof sendSessionDetailMap;
type ApiParams = Parameters<Api>[0];
type ApiReturnType = ReturnType<Api>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useSessionDetailMutation = ({
  onError,
  onSuccess,
  onMutate,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);

  const mutation = useMutation({
    mutationFn: async ({
      sessionId,
      timeSplitMap,
      totalTime,
      latestScreen,
      sessionEndTime,
      sessionStartTime,
    }) => {
      if (!authToken) {
        throw Error('not auth');
      }
      return await sendSessionDetailMap({
        authToken,
        sessionId,
        timeSplitMap,
        totalTime,
        latestScreen,
        sessionEndTime,
        sessionStartTime,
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
    onError(error: Error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useSessionDetailMutation;
