import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { fetchAvailableItems, reactToMatch } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import {
  PendingMatchQueryData,
  useAuth,
  useFetchInitData,
  useInitDataMutation,
  useUserDetailsQuery,
} from '@hooks';
import { useQueryClient } from '@providers';
import { InitData, UserAppConfig } from '@types';
import { AnalyticsManager } from '@managers';

import { SchmoozedYouQueryData } from './useSchmoozedYouMatches';
import { ReactedMatchesCacheQueryData } from './useReactedMatchesCache';

type InfiniteQueryData = {
  pages: SchmoozedYouQueryData[];
  pageParams: unknown[];
};
type ReactToMatchApi = typeof reactToMatch;
type ApiParams = Parameters<ReactToMatchApi>[0];
type ApiReturnType = ReturnType<ReactToMatchApi>;

type MutationArgs = Omit<ApiParams, 'authToken' | 'screenType'> & {
  type: 'schmoozedYou' | 'pendingMatch';
};
type FetchItemsApiResponse = Awaited<ReturnType<typeof fetchAvailableItems>>;
type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useReactToMatchMutation = ({
  onError,
  onSuccess,
  onMutate,
  ...options
}: Options) => {
  const { mutate: initMutation } = useInitDataMutation();
  const { data: userConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const updatePendingMatches = (matchId: number) => {
    const oldData = queryClient.getQueryData<PendingMatchQueryData>(
      QueryKeyGenerator.PendingMatches()
    ) as PendingMatchQueryData;
    const newData = { ...oldData };
    queryClient.setQueryData(QueryKeyGenerator.PendingMatches(), () => ({
      ...newData,
      pendingMatchList: oldData.pendingMatchList.filter(
        (match) => match.otherUserProfile.userId !== matchId
      ),
    }));
  };

  const updateSchmoozedYouData = (matchId: number) => {
    const oldData = queryClient.getQueryData<InfiniteQueryData>(
      QueryKeyGenerator.SchmoozedYouMatches()
    ) as InfiniteQueryData;
    const newData = { ...oldData };
    queryClient.setQueryData(QueryKeyGenerator.SchmoozedYouMatches(), () => ({
      ...newData,

      pages: oldData.pages.map((page) => {
        return {
          ...page,
          totalCount: page.schmoozedYouMatches.filter(
            (match) => match.matchSuggestion.otherUserProfile.userId !== matchId
          ).length,
          schmoozedYouMatches: page.schmoozedYouMatches.filter(
            (match) => match.matchSuggestion.otherUserProfile.userId !== matchId
          ),
        };
      }),
    }));
  };

  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  if (!authToken) {
    throw Error('not auth');
  }

  const { mutate } = useInitDataMutation();
  const { data: config } = useFetchInitData();
  const { data: user } = useUserDetailsQuery();
  const mutation = useMutation({
    mutationFn: async ({ abortSignal, matchId, status, userActions, type }) => {
      return await reactToMatch({
        authToken,
        abortSignal,
        matchId,
        status,
        userActions,
        screenType: type === 'schmoozedYou' ? 'SCHMOOZED_YOU' : 'PENDING_MATCH',
      });
    },

    onMutate: (variables) => {
      if (onMutate) {
        onMutate(variables);
      }

      if (variables.type === 'pendingMatch') {
        queryClient.setQueryData(
          QueryKeyGenerator.ReactedMatchesCache(),
          (prev: ReactedMatchesCacheQueryData) => {
            if (!prev) {
              return {
                pendingMatches: new Set([
                  { matchId: variables.matchId, reaction: variables.status },
                ]),
              };
            }
            if (prev.pendingMatches) {
              return {
                ...prev,
                pendingMatches: new Set([
                  ...prev.pendingMatches,
                  { matchId: variables.matchId, reaction: variables.status },
                ]),
              };
            } else {
              return {
                ...prev,
                pendingMatches: new Set([
                  { matchId: variables.matchId, reaction: variables.status },
                ]),
              };
            }
          }
        );
        updatePendingMatches(variables.matchId);
      } else if (variables.type === 'schmoozedYou') {
        queryClient.setQueryData(
          QueryKeyGenerator.ReactedMatchesCache(),
          (prev: ReactedMatchesCacheQueryData) => {
            if (!prev) {
              return {
                schmoozedYouMatches: new Set([
                  { matchId: variables.matchId, reaction: variables.status },
                ]),
              };
            }
            if (prev.schmoozedYouMatches) {
              return {
                ...prev,
                schmoozedYouMatches: new Set([
                  ...prev.schmoozedYouMatches,
                  { matchId: variables.matchId, reaction: variables.status },
                ]),
              };
            } else {
              return {
                ...prev,
                schmoozedYouMatches: new Set([
                  { matchId: variables.matchId, reaction: variables.status },
                ]),
              };
            }
          }
        );

        // Filter the reacted match from the schmoozed you list
        updateSchmoozedYouData(variables.matchId);

        // Store the first schmoozed you match id in the user config
        if (
          !userConfig?.firstSchmoozedYou.matchId &&
          variables.type === 'schmoozedYou'
        ) {
          queryClient.setQueryData(
            QueryKeyGenerator.InitData(),
            (prevData: InitData) => {
              return {
                ...prevData,
                userAppConfig: {
                  ...prevData.userAppConfig,
                  firstSchmoozedYou: {
                    matchId: variables.matchId,
                    reaction: variables.status,
                  },
                },
              };
            }
          );
        }
      }
    },
    onError(error, variables, context) {
      queryClient.setQueryData(
        QueryKeyGenerator.AvailableItems(),
        (oldData: FetchItemsApiResponse) => {
          return oldData;
        }
      );
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data, payload, context) => {
      queryClient.setQueryData(QueryKeyGenerator.AvailableItems(), () => {
        return data;
      });
      const localUserAppConfig: Nullable<Nullable<Partial<UserAppConfig>>> = {};
      if (
        !userConfig?.firstSchmoozedYou.matchId &&
        payload.type === 'schmoozedYou'
      ) {
        localUserAppConfig['firstSchmoozedYou'] = {
          matchId: payload.matchId,
          reaction: payload.status,
        };
      }
      const totalSchmoozedCount = config
        ? config.userAppConfig.matchReactions.pendingMatches.filter(
            (item) => item.reaction !== 'snooze'
          ).length
        : 0;

      if (totalSchmoozedCount < 3 && config) {
        if (payload.type === 'schmoozedYou') {
          localUserAppConfig['matchReactions'] = {
            ...config.userAppConfig.matchReactions,
            schmoozedYouMatches: [
              ...config.userAppConfig.matchReactions.schmoozedYouMatches,
              { matchId: payload.matchId, reaction: payload.status },
            ],
          };
        } else if (payload.type === 'pendingMatch') {
          localUserAppConfig['matchReactions'] = {
            ...config.userAppConfig.matchReactions,
            pendingMatches: [
              ...config.userAppConfig.matchReactions.pendingMatches,
              { matchId: payload.matchId, reaction: payload.status },
            ],
          };
        }
      }

      if (
        config &&
        config.userAppConfig.firstChatroomId === 'NA' &&
        payload.type === 'schmoozedYou'
      ) {
        localUserAppConfig['firstChatroomId'] = payload.matchId.toString();
      }

      initMutation(localUserAppConfig);
      if (onSuccess) {
        onSuccess(data, payload, context);
      }

      if (!!config && !config.userAppConfig.adEvents['First Match Reaction']) {
        AnalyticsManager.registerAdsEvent('first_match_reaction');
        AnalyticsManager.registerAppsflyerEventForAttribution(
          'First Match Reaction'
        );
        mutate({
          adEvents: {
            ...config.userAppConfig.adEvents,
            'First Match Reaction': true,
          },
        });
        queryClient.setQueryData(
          QueryKeyGenerator.InitData(),
          (prevData: InitData) => {
            if (!prevData) return;
            return {
              ...prevData,
              userAppConfig: {
                ...prevData.userAppConfig,
                adEvents: {
                  ...prevData.userAppConfig.adEvents,
                  'First Match Reaction': true,
                },
              },
            };
          }
        );
      }
      if (
        !!config &&
        user?.gender === 'Female' &&
        !config?.userAppConfig.adEvents['Female First Match Reaction']
      ) {
        AnalyticsManager.registerAdsEvent('female_first_match_reaction');
        AnalyticsManager.registerAppsflyerEventForAttribution(
          'Female First Match Reaction'
        );
        mutate({
          adEvents: {
            ...config.userAppConfig.adEvents,
            'Female First Match Reaction': true,
          },
        });
        queryClient.setQueryData(
          QueryKeyGenerator.InitData(),
          (prevData: InitData) => {
            if (!prevData) return;
            return {
              ...prevData,
              userAppConfig: {
                ...prevData.userAppConfig,
                adEvents: {
                  ...prevData.userAppConfig.adEvents,
                  'Female First Match Reaction': true,
                },
              },
            };
          }
        );
      }
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useReactToMatchMutation;
