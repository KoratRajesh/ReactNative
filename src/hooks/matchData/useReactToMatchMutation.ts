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

type MutationArgs = Omit<ApiParams, 'authToken'>;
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
    mutationFn: async ({ matchId, payload }) => {
      return await reactToMatch({
        authToken,
        matchId,
        payload,
      });
    },

    onMutate: (variables) => {
      if (onMutate) {
        onMutate(variables);
      }

      if (variables.payload.screenType === 'PENDING_MATCH') {
        queryClient.setQueryData(
          QueryKeyGenerator.ReactedMatchesCache(),
          (prev: ReactedMatchesCacheQueryData) => {
            if (!prev) {
              return {
                pendingMatches: new Set([
                  {
                    matchId: variables.matchId,
                    reaction: variables.payload.status,
                  },
                ]),
              };
            }
            if (prev.pendingMatches) {
              return {
                ...prev,
                pendingMatches: new Set([
                  ...prev.pendingMatches,
                  {
                    matchId: variables.matchId,
                    reaction: variables.payload.status,
                  },
                ]),
              };
            } else {
              return {
                ...prev,
                pendingMatches: new Set([
                  {
                    matchId: variables.matchId,
                    reaction: variables.payload.status,
                  },
                ]),
              };
            }
          }
        );
        updatePendingMatches(variables.matchId);
      } else if (variables.payload.screenType === 'SCHMOOZED_YOU') {
        queryClient.setQueryData(
          QueryKeyGenerator.ReactedMatchesCache(),
          (prev: ReactedMatchesCacheQueryData) => {
            if (!prev) {
              return {
                schmoozedYouMatches: new Set([
                  {
                    matchId: variables.matchId,
                    reaction: variables.payload.status,
                  },
                ]),
              };
            }
            if (prev.schmoozedYouMatches) {
              return {
                ...prev,
                schmoozedYouMatches: new Set([
                  ...prev.schmoozedYouMatches,
                  {
                    matchId: variables.matchId,
                    reaction: variables.payload.status,
                  },
                ]),
              };
            } else {
              return {
                ...prev,
                schmoozedYouMatches: new Set([
                  {
                    matchId: variables.matchId,
                    reaction: variables.payload.status,
                  },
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
          variables.payload.screenType === 'SCHMOOZED_YOU'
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
                    reaction: variables.payload.status,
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
        payload.payload.screenType === 'SCHMOOZED_YOU'
      ) {
        localUserAppConfig['firstSchmoozedYou'] = {
          matchId: payload.matchId,
          reaction: payload.payload.status,
        };
      }
      if (
        config &&
        config.userAppConfig.firstChatroomId === 'NA' &&
        payload.payload.screenType === 'SCHMOOZED_YOU'
      ) {
        localUserAppConfig['firstChatroomId'] = payload.matchId.toString();
      }

      if (Object.keys(localUserAppConfig).length > 0) {
        initMutation(localUserAppConfig);
      }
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
      // remove local compliment cache and reset the data
      queryClient.removeQueries({
        queryKey: QueryKeyGenerator.LocalComplimentData(),
        exact: true,
      });
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useReactToMatchMutation;
