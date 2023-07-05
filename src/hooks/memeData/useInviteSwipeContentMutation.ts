import { saveInviteMemeInteraction } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Logger, QueryKeyGenerator } from '@utils';
import { QueryData } from './useInviteResultQuery';

type MemeShareApi = typeof saveInviteMemeInteraction;
type ApiParams = Parameters<MemeShareApi>[0];
type ApiReturnType = ReturnType<MemeShareApi>;

interface MutationArgs extends ApiParams {
  posts: ApiParams['posts'];
  sessionId: ApiParams['sessionId'];
  authToken: ApiParams['authToken'];
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useInviteSwipeContentMutation = ({
  onError,

  ...options
}: Options) => {
  const client = useQueryClient();
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ posts, sessionId }) => {
      return saveInviteMemeInteraction({
        authToken,
        posts,
        sessionId,
      });
    },
    onSuccess: (data) => {
      client.setQueryData<QueryData>(
        QueryKeyGenerator.InviteSwipeResult(),
        () => {
          return {
            personalityHeader: data?.personality_header,
            personalityText: data?.personality_text,
            launchesIn: data.launches_in,
            shareCount: data.share_count,
            vibingWithCount: data.vibing_with_count,
            sessionId: data.session_id,
          };
        }
      );
      return data;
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

export default useInviteSwipeContentMutation;
