import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { aiComplimentAction } from '@api/v1/match-assistant';
import { useAuth } from '@hooks/auth';

type AiComplimentActionApi = typeof aiComplimentAction;
type ApiReturnType = ReturnType<AiComplimentActionApi>;

type MutationArgs = {
  action:
    | 'NOT_SENT'
    | 'SENT_WITH_EDIT'
    | 'SENT_WITHOUT_EDIT'
    | 'CLEARED_TEXT'
    | 'VIEWED_SUGGESTION';
  suggestionId: string;
  otherUserId: number;
  sent_similarity_score: number | null;
};

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useAiComplimentActionMutation = ({
  onError,

  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);

  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({
      action,
      suggestionId,
      otherUserId,
      sent_similarity_score,
    }: MutationArgs) => {
      return await aiComplimentAction({
        action,
        suggestionId,
        otherUserId,
        sent_similarity_score,
      });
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

export default useAiComplimentActionMutation;
