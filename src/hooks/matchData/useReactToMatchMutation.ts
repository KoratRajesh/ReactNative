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
        newData.totalCounts.totalSyMatchesCount =
          newData.totalCounts.totalSyMatchesCount - 1;

        const filter = primitiveStorage.getString(MetaInfoStorageKeys.SYFilter);

        switch (filter) {
          case 'Verified':
            newData.totalCounts.totalVerifiedProfiles =
              newData.totalCounts.totalVerifiedProfiles - 1;
            break;
          case 'Active Today':
            newData.totalCounts.totalActiveTodayCount =
              newData.totalCounts.totalActiveTodayCount - 1;
            break;
          case 'Dating Intentions':
            newData.totalCounts.totalWithDatingIntentionsCount =
              newData.totalCounts.totalWithDatingIntentionsCount - 1;
            break;
          case 'Filled bio':
            newData.totalCounts.totalWithPromptsCount =
              newData.totalCounts.totalWithPromptsCount - 1;
            break;
          case 'Hometown':
            newData.totalCounts.totalWithHometownCount =
              newData.totalCounts.totalWithHometownCount - 1;
            break;
          case 'Religious Belief':
            newData.totalCounts.totalWithReligiousBeliefCount =
              newData.totalCounts.totalWithReligiousBeliefCount - 1;
            break;
          default:
            break;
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
