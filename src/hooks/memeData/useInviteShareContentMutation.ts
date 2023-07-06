import { saveInviteShareInteraction } from '@api';
import { useAuth } from '@hooks/auth';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Logger } from '@utils';

type MemeShareApi = typeof saveInviteShareInteraction;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

interface MutationArgs extends ApiParams {
  platformId: number;
  sessionId: ApiParams['sessionId'];
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useInviteShareContentMutation = ({ onError, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ platformId, sessionId }) => {
      return saveInviteShareInteraction({
        authToken,
        platformId,
        sessionId,
      });
    },
    onError(error, variables, context) {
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

export default useInviteShareContentMutation;
