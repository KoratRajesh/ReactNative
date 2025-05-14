import { InitData, UserAppConfig } from '@types';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import {
  PendingMatchQueryData,
  SYFiltersData,
  useAuth,
  useFetchInitData,
  useFetchSyBucketData,
  useInitDataMutation,
  useUserDetailsQuery,
} from '@hooks';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { fetchAvailableItems, reactToMatch } from '@api';

import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { AnalyticsManager } from '@managers';
import { MetaInfoStorageKeys } from '@storage';
import { ReactToMatchData } from '@api/v1/matches/types';
import { ReactedMatchesCacheQueryData } from './useReactedMatchesCache';
import { SchmoozedYouCacheData } from './useSchmoozedYouCache';
import { SchmoozedYouMatchesV2QueryData } from './useSchmoozedYouMatchesV2';
import Toast from 'react-native-toast-message';
import { primitiveStorage } from '@storage';
import { useCallback } from 'react';
import { useQueryClient } from '@providers';

type ReactToMatchApi = typeof reactToMatch;
type ApiParams = Parameters<ReactToMatchApi>[0];
type ApiReturnType = ReturnType<ReactToMatchApi>;

type MutationArgs = Omit<ApiParams, 'authToken'> & {
  isVerified: boolean;
  verificationRefetchCheck?: () => void;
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
  const { toggleVerificationFilter } = useFetchSyBucketData();
  const { data: userConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const queryClient = useQueryClient();

  const verificationRefetchCheck = useCallback(() => {
    const filters = queryClient.getQueryData<SYFiltersData>(
      QueryKeyGenerator.SyFilters()
    );
    const onlyVerifiedProfiles = filters?.onlyVerifiedProfiles ?? false;
    if (!onlyVerifiedProfiles) return;
    Toast.show({
      type: 'successToast',
      text1:
        "You've reacted to all verified profiles. Here are other liked profiles!",
    });
    toggleVerificationFilter();
  }, [queryClient, toggleVerificationFilter]);

  const updateMatchesCache = (
    screenTypeKey: ReactToMatchData['screenType'],
    matchKey: string,
    variables: MutationArgs
  ) => {
    queryClient.setQueryData(
      QueryKeyGenerator.ReactedMatchesCache(),
      (prev: ReactedMatchesCacheQueryData) => {
        const newMatch = {
          matchId: variables.matchId,
          reaction: variables.payload.status,
        };

        if (!prev) {
          return {
            [matchKey]: new Set([newMatch]),
          };
        }

        return {
          ...prev,
          [matchKey]: new Set([...(prev[matchKey] || []), newMatch]),
        };
      }
    );
  };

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
      schmoozedYouList: oldData.schmoozedYouList.filter(
        (match) => match.otherUserProfile.userId !== matchId
      ),
    }));
  };

  const updateSchmoozedYouData = (matchId: number, isVerified: boolean) => {
    queryClient.setQueryData<SchmoozedYouMatchesV2QueryData>(
      QueryKeyGenerator.SchmoozedYouBucketedMatches(),
      (data) => {
        if (!data) return data;
        const newData = { ...data };
        newData.bucketedSyMatches = newData.bucketedSyMatches.map((bucket) => {
          return {
            ...bucket,
            matches: bucket.matches.filter(
              (item) => item.otherUserProfile.userId !== matchId
            ),
          };
        });

        if (isVerified) {
          newData.totalVerifiedProfiles = newData.totalVerifiedProfiles - 1;
        }

        const allfilter = newData.filterConfig.filters.find(
          (filter) => filter.key === 'all'
        );
        if (allfilter) {
          allfilter.count = allfilter.count - 1;
        }

        const filterKey = primitiveStorage.getString(
          MetaInfoStorageKeys.SYFilter
        );

        if (filterKey && filterKey !== 'all') {
          const filter = newData.filterConfig.filters.find(
            (filter) => filter.key === filterKey
          );
          if (filter) {
            filter.count = filter.count - 1;
          }
        }

        const matchesCount = newData.bucketedSyMatches.reduce(
          (acc, bucket) => acc + bucket.matches.length,
          0
        );

        if (matchesCount === 0 && newData.totalVerifiedProfiles === 0) {
          verificationRefetchCheck();
        }

        return newData;
      }
    );

    queryClient.setQueryData<SchmoozedYouCacheData>(
      QueryKeyGenerator.SchmoozedYouCache(),
      (data) => {
        if (!data) return data;
        return {
          ...data,
          recentMatches: data.recentMatches.filter(
            (match) => match.otherUserProfile.userId !== matchId
          ),
        };
      }
    );
  };

  const authToken = useAuth((auth) => auth.token);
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
      if (variables.payload.screenType === 'PENDING_MATCH') {
        updateMatchesCache('PENDING_MATCH', 'pendingMatches', variables);
        updatePendingMatches(variables.matchId);
      } else if (variables.payload.screenType === 'PENDING_MATCH_SCM_YOU_REC') {
        updateMatchesCache(
          'PENDING_MATCH_SCM_YOU_REC',
          'pendingMatchScmYouRec',
          variables
        );
        updatePendingMatches(variables.matchId);
        updateSchmoozedYouData(variables.matchId, variables.isVerified);
      } else if (variables.payload.screenType === 'SCHMOOZED_YOU') {
        updateMatchesCache('SCHMOOZED_YOU', 'schmoozedYouMatches', variables);
        // Filter the reacted match from the schmoozed you list
        updateSchmoozedYouData(variables.matchId, variables.isVerified);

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
      if (onMutate) {
        onMutate(variables);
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
      if (onSuccess) {
        onSuccess(data, payload, context);
      }
      queryClient.setQueryData(
        QueryKeyGenerator.AvailableItems(),
        (oldData: FetchItemsApiResponse['data'] | undefined) => {
          if (!oldData) return data;
          const itemsAllocated = {
            compliment:
              data.itemsAllocated?.compliment ??
              oldData.itemsAllocated?.compliment,
            superlike:
              data.itemsAllocated?.superlike ??
              oldData.itemsAllocated?.superlike,
            twoXMemes:
              data.itemsAllocated?.twoXMemes ??
              oldData.itemsAllocated?.twoXMemes,
            readReceipt:
              data.itemsAllocated?.readReceipt ??
              oldData.itemsAllocated?.readReceipt,
            candle:
              data.itemsAllocated?.candle ?? oldData.itemsAllocated?.candle,
            chocolate:
              data.itemsAllocated?.chocolate ??
              oldData.itemsAllocated?.chocolate,
            crown: data.itemsAllocated?.crown ?? oldData.itemsAllocated?.crown,
            notebook:
              data.itemsAllocated?.notebook ?? oldData.itemsAllocated?.notebook,
            tea: data.itemsAllocated?.tea ?? oldData.itemsAllocated?.tea,
            thuglifeSpecs:
              data.itemsAllocated?.thuglifeSpecs ??
              oldData.itemsAllocated?.thuglifeSpecs,
            tissueBox:
              data.itemsAllocated?.tissueBox ??
              oldData.itemsAllocated?.tissueBox,
            aiMessage:
              data.itemsAllocated?.aiMessage ??
              oldData.itemsAllocated?.aiMessage,
            rose: data.itemsAllocated?.rose ?? oldData.itemsAllocated?.rose,
          };
          const itemsAvailable = {
            compliment:
              data.itemsAvailable?.compliment ??
              oldData.itemsAvailable?.compliment,
            superlike:
              data.itemsAvailable?.superlike ??
              oldData.itemsAvailable?.superlike,
            twoXMemes:
              data.itemsAvailable?.twoXMemes ??
              oldData.itemsAvailable?.twoXMemes,
            readReceipt:
              data.itemsAvailable?.readReceipt ??
              oldData.itemsAvailable?.readReceipt,
            candle:
              data.itemsAvailable?.candle ?? oldData.itemsAvailable?.candle,
            chocolate:
              data.itemsAvailable?.chocolate ??
              oldData.itemsAvailable?.chocolate,
            crown: data.itemsAvailable?.crown ?? oldData.itemsAvailable?.crown,
            notebook:
              data.itemsAvailable?.notebook ?? oldData.itemsAvailable?.notebook,
            tea: data.itemsAvailable?.tea ?? oldData.itemsAvailable?.tea,
            thuglifeSpecs:
              data.itemsAvailable?.thuglifeSpecs ??
              oldData.itemsAvailable?.thuglifeSpecs,
            tissueBox:
              data.itemsAvailable?.tissueBox ??
              oldData.itemsAvailable?.tissueBox,
            aiMessage:
              data.itemsAvailable?.aiMessage ??
              oldData.itemsAvailable?.aiMessage,
            rose: data.itemsAvailable?.rose ?? oldData.itemsAvailable?.rose,
          };
          return {
            ...oldData,
            itemsAvailable: itemsAvailable,
            itemsAllocated: itemsAllocated,
          };
        }
      );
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

      if (!!config && !config.userAppConfig.adEvents['First Match Reaction']) {
        AnalyticsManager.registerAdsEvent('first_match_reaction');
        AnalyticsManager.sendAppEventToAdjust(
          AdjustEventTokenEnum.FirstMatchReaction
        );
        if (payload.payload.status !== 'snooze') {
          AnalyticsManager.sendAppEventToAdjust(
            AdjustEventTokenEnum.FirstMatchSchmoozed
          );
        }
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
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    ...options,
  });
  return { ...mutation, updatePendingMatches, updateSchmoozedYouData };
};

export default useReactToMatchMutation;
