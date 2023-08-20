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
            isWhitelistedRegion: data.is_whitelisted_region,
            inviteForLaunch: data.invite_for_launch && {
              state: data.invite_for_launch?.state,
              copies: {
                SELF: {
                  header: data.invite_for_launch?.copies.SELF.header,
                  body: data.invite_for_launch?.copies.SELF.body,
                  rsvpText: data.invite_for_launch?.copies.SELF.rsvp_text,
                  waMeLink: data.invite_for_launch?.copies.SELF.wa_me_link,
                },
                FRIENDS: {
                  header: data.invite_for_launch?.copies.FRIENDS.header,
                  body: data.invite_for_launch?.copies.FRIENDS.body,
                  rsvpText: data.invite_for_launch?.copies.FRIENDS.rsvp_text,
                },
              },
            },
            openCityMeta: {
              state: data.open_city_meta?.state,
              copies: {
                SELF: {
                  header: data.open_city_meta?.copies.SELF.header ?? '',
                  body: data.open_city_meta?.copies.SELF.body ?? '',
                  rsvpText: data.open_city_meta?.copies.SELF.rsvp_text ?? '',
                },
                FRIENDS: {
                  header: data.open_city_meta?.copies.FRIENDS.header ?? '',
                  body: data.open_city_meta?.copies.FRIENDS.body ?? '',
                  rsvpText: data.open_city_meta?.copies.FRIENDS.rsvp_text ?? '',
                },
              },
            },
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
