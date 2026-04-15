import { InitData, MemeSwipeableItem, UserAppConfig } from '@types';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import {
  PendingMatchQueryData,
  SYFiltersData,
  ShortcutProfilesQueryData,
  useAuth,
  useFetchInitData,
  useFetchSingleFlowProducts,
  useFetchSyBucketData,
  useInitDataMutation,
  useUserDetailsQuery,
} from '@hooks';
import {
  InfiniteData,
  UseMutationOptions,
  useMutation,
} from '@tanstack/react-query';
import { fetchAvailableItems, reactToMatch } from '@api';

import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { AnalyticsManager } from '@managers';
import useGlobalAISearch from './useGlobalAISearch';
import { OracleCuratedForYouQueryData } from './useOracleCuratedForYouQuery';
import { OracleRevealPendingMatchesPaginatedQueryData } from './useOracleRevealPendingMatchesPaginated';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { ReactToMatchData } from '@api/v1/matches/types';
import { ReactedMatchesCacheQueryData } from './useReactedMatchesCache';
import { SchmoozedYouCacheData } from './useSchmoozedYouCache';
import { SchmoozedYouMatchesV2QueryData } from './useSchmoozedYouMatchesV2';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import Toast from 'react-native-toast-message';
import { aiComplimentAction } from '@api/v1/match-assistant';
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
  const { data: products } = useFetchSingleFlowProducts({
    flowName: ProductFlow.PurchaseFlow,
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
      pendingMatchList: oldData.pendingMatchList?.filter(
        (match) => match.otherUserProfile.userId !== matchId
      ),
      schmoozedYouList: oldData.schmoozedYouList?.filter(
        (match) => match.otherUserProfile.userId !== matchId
      ),
    }));
  };

  const checkIfEmptyThenRefetch = () => {
    const previousData = queryClient.getQueryData<ShortcutProfilesQueryData>(
      QueryKeyGenerator.ShortcutPendingMatches()
    );
    const data = previousData?.pages;
    if (data?.length) {
      const lastPage = data[data.length - 1];
      const restCount = lastPage?.pendingMatchesTotalCount ?? 0;
      if (restCount === 0) {
        refetchShortcuts();
      }
    }
  };

  const updateShortcutMatches = (matchId: number) => {
    queryClient.setQueryData<ShortcutProfilesQueryData>(
      QueryKeyGenerator.ShortcutPendingMatches(),
      (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page) => {
            const filteredPending = page.pendingMatchList?.filter(
              (match) => match.otherUserProfile.userId !== matchId
            );
            const removedCount =
              page.pendingMatchList.length - filteredPending.length;
            return {
              ...page,
              pendingMatchList: filteredPending,
              pendingMatchesTotalCount: Math.max(
                0,
                page.pendingMatchesTotalCount - removedCount
              ),
            };
          }),
        };
      }
    );
  };

  const refetchShortcuts = () => {
    queryClient.invalidateQueries({
      queryKey: QueryKeyGenerator.ShortcutPendingMatches(),
    });
  };
  const { removeReactedProfileFromCache } = useGlobalAISearch({
    query: '',
    enabled: false,
  });
  const updateGlobalAISearchData = (matchId: number) => {
    removeReactedProfileFromCache(matchId);
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const updateSchmoozedYouAISearchData = (matchId: number) => {
    return;
    // Invalidate all AI search results across all search terms
    // This ensures the profile is removed from all cached search results
    queryClient.invalidateQueries({
      predicate: (query) => {
        const queryKey = query.queryKey as string[];
        return (
          queryKey.length >= 3 &&
          queryKey[0] === 'ai' &&
          queryKey[1] === 'search' &&
          queryKey[2] === 'results'
        );
      },
    });
  };

  const updateOracleRevealPendingMatchesData = (matchId: number) => {
    queryClient.setQueryData<
      InfiniteData<OracleRevealPendingMatchesPaginatedQueryData>
    >(QueryKeyGenerator.OracleRevealPendingMatches(), (oldData) => {
      if (!oldData) return oldData;
      return {
        ...oldData,
        pages: oldData.pages.map((page) => {
          const filteredPending = page.pendingMatches?.filter(
            (match) => match.otherUserProfile.userId !== matchId
          );
          const removedCount =
            (page.pendingMatches?.length ?? 0) - (filteredPending?.length ?? 0);
          return {
            ...page,
            pendingMatches: filteredPending,
            pendingMatchesCountTotal: Math.max(
              0,
              page.pendingMatchesCountTotal - removedCount
            ),
          };
        }),
      };
    });
  };

  const updateOracleCuratedForYouData = (matchId: number) => {
    queryClient.setQueryData<OracleCuratedForYouQueryData>(
      QueryKeyGenerator.OracleCuratedForYou(),
      (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          categories: oldData.categories
            .map((category) => ({
              ...category,
              profiles: category.profiles.filter(
                (profile) => profile.userId !== matchId
              ),
            }))
            .filter((category) => category.profiles.length > 0),
        };
      }
    );
  };

  const checkIfOracleEmptyThenRefetch = () => {
    const data = queryClient.getQueryData<OracleCuratedForYouQueryData>(
      QueryKeyGenerator.OracleCuratedForYou()
    );
    if (!data) return;
    const totalProfilesCount = data.categories.reduce(
      (acc, cat) => acc + (cat.profiles?.length || 0),
      0
    );
    if (totalProfilesCount === 0) {
      queryClient.invalidateQueries({
        queryKey: QueryKeyGenerator.OracleCuratedForYou(),
      });
    }
  };

  const updateSchmoozedYouData = (
    matchId: number,
    isVerified: boolean,
    extendedFeature?: number
  ) => {
    if (extendedFeature === 1) {
      return;
    }
    queryClient.setQueriesData<SchmoozedYouMatchesV2QueryData>(
      { queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches() },
      (data) => {
        if (!data) return data;
        const newData: SchmoozedYouMatchesV2QueryData = {
          ...data,
          filterConfig: {
            ...data.filterConfig,
            filters: data.filterConfig.filters.map((f) => ({ ...f })),
          },
        };
        newData.bucketedSyMatches = newData.bucketedSyMatches.map((bucket) => {
          return {
            ...bucket,
            matches: bucket.matches?.filter(
              (item) => item.otherUserProfile.userId !== matchId
            ),
          };
        });

        // Check which filters had this match and update their counts
        // We need to check the original data (before filtering) to see which filters contained this match
        let wasInVerifiedFilter = false;
        let wasInAllFilter = false;

        // Check all buckets to see which filters this match belonged to
        data.bucketedSyMatches.forEach((bucket) => {
          const hadMatch = bucket.matches?.some(
            (item) => item.otherUserProfile.userId === matchId
          );
          if (hadMatch) {
            // This bucket had the match, so all filters should be decremented
            // But we need to check filter-specific conditions
            wasInAllFilter = true; // If match exists in any bucket, it's in 'all'

            // Check if match was verified
            const matchData = bucket.matches?.find(
              (item) => item.otherUserProfile.userId === matchId
            );
            if (matchData?.otherUserProfile.isProfileVerified) {
              wasInVerifiedFilter = true;
            }
          }
        });

        // Update 'all' filter count
        const allFilter = newData.filterConfig.filters.find(
          (filter) => filter.key === 'all'
        );
        if (allFilter && wasInAllFilter) {
          allFilter.count = Math.max(0, allFilter.count - 1);
        }

        // Update 'verified' filter count
        const verifiedFilter = newData.filterConfig.filters.find(
          (filter) =>
            filter.key === 'verified' || filter.key === 'only_verified_profiles'
        );
        if (verifiedFilter && wasInVerifiedFilter) {
          verifiedFilter.count = Math.max(0, verifiedFilter.count - 1);
        }

        // Update other filter counts by checking if match existed in their buckets
        // For all filters like 'hometown', etc.
        newData.filterConfig.filters.forEach((filter) => {
          // Skip 'all' and 'verified' as we already handled them
          if (
            filter.key === 'all' ||
            filter.key === 'verified' ||
            filter.key === 'only_verified_profiles'
          ) {
            return;
          }

          // Check if this filter had the match in the original data
          const hadMatchInFilter = data.bucketedSyMatches.some((bucket) =>
            bucket.matches?.some(
              (item) => item.otherUserProfile.userId === matchId
            )
          );
          if (hadMatchInFilter) {
            filter.count = Math.max(0, filter.count - 1);
          }
        });

        const matchesCount = newData.bucketedSyMatches.reduce(
          (acc, bucket) => acc + bucket.matches.length,
          0
        );

        const verifiedCount = verifiedFilter?.count ?? 0;
        if (matchesCount === 0 && verifiedCount === 0) {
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
          recentMatches: data.recentMatches?.filter(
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
      // Read AI compliment analytics from storage and call the API (fire and forget)
      const aiAnalyticsData = primitiveStorage.getString(
        MetaInfoStorageKeys.AiComplimentAnalytics
      );
      if (aiAnalyticsData) {
        try {
          const analyticsPayload = JSON.parse(aiAnalyticsData);
          // Call the AI compliment action API without waiting
          aiComplimentAction({
            action: analyticsPayload.action,
            suggestionId: analyticsPayload.suggestionId,
            otherUserId: analyticsPayload.otherUserId,
            sent_similarity_score: analyticsPayload.sentSimilarityScore,
          }).catch((error) => {
            Logger.error({ error: error as Error });
          });
          // Clear the storage after initiating the call
          primitiveStorage.delete(MetaInfoStorageKeys.AiComplimentAnalytics);
        } catch (error) {
          Logger.error({ error: error as Error });
        }
      }

      return await reactToMatch({
        authToken,
        matchId,
        payload,
      });
    },

    onMutate: (variables) => {
      if (variables.payload.screenType === 'SHORTCUT') {
        updateShortcutMatches(variables.matchId);
      } else if (variables.payload.screenType === 'PENDING_MATCH') {
        primitiveStorage.delete(MetaInfoStorageKeys.MatchRecData);
        primitiveStorage.delete(MetaInfoStorageKeys.MatchRecTimestamp);
        updateMatchesCache('PENDING_MATCH', 'pendingMatches', variables);
        updatePendingMatches(variables.matchId);
      } else if (variables.payload.screenType === 'PENDING_MATCH_SCM_YOU_REC') {
        updateMatchesCache(
          'PENDING_MATCH_SCM_YOU_REC',
          'pendingMatchScmYouRec',
          variables
        );
        updatePendingMatches(variables.matchId);
        updateSchmoozedYouData(
          variables.matchId,
          variables.isVerified,
          variables.payload.extendedFeature
        );
      } else if (variables.payload.screenType === 'SCHMOOZED_YOU') {
        updateMatchesCache('SCHMOOZED_YOU', 'schmoozedYouMatches', variables);
        // Filter the reacted match from the schmoozed you list
        updateSchmoozedYouData(
          variables.matchId,
          variables.isVerified,
          variables.payload.extendedFeature
        );
        updateSchmoozedYouAISearchData(variables.matchId);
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
                    reaction: variables.payload
                      .status as UserAppConfig['firstSchmoozedYou']['reaction'],
                  },
                },
              };
            }
          );
        }
      } else if (
        variables.payload.screenType === 'U1_ORACLE_CURATED_PENDING' ||
        variables.payload.screenType === 'U1_ORACLE_CURATED_REVEAL'
      ) {
        updateOracleCuratedForYouData(variables.matchId);
        updateOracleRevealPendingMatchesData(variables.matchId);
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
      if (payload.payload.screenType === 'SHORTCUT') {
        checkIfEmptyThenRefetch();
      }
      if (
        payload.payload.screenType === 'U1_ORACLE_CURATED_PENDING' ||
        payload.payload.screenType === 'U1_ORACLE_CURATED_REVEAL'
      ) {
        checkIfOracleEmptyThenRefetch();
      }
      updateGlobalAISearchData(payload.matchId); //no need to add check if action is taken then no furter action can be taken
      // this is very bad practice todo amir migrate it
      queryClient.setQueryData(
        QueryKeyGenerator.AvailableItems(),
        (oldData: FetchItemsApiResponse['data'] | undefined) => {
          if (!oldData) return data;
          const itemsAllocated = {
            ...oldData.itemsAllocated,
            poke:
              data.itemsAllocated?.poke >= 0
                ? data.itemsAllocated?.poke
                : oldData.itemsAllocated?.poke,
            boostProfile:
              data.itemsAllocated?.boostProfile >= 0
                ? data.itemsAllocated?.boostProfile
                : oldData.itemsAllocated?.boostProfile,
            shortcutProfile:
              data.itemsAllocated?.shortcutProfile >= 0
                ? data.itemsAllocated?.shortcutProfile
                : oldData.itemsAllocated?.shortcutProfile,
            compliment:
              data.itemsAllocated?.compliment >= 0
                ? data.itemsAllocated?.compliment
                : oldData.itemsAllocated?.compliment,
            superlike:
              data.itemsAllocated?.superlike >= 0
                ? data.itemsAllocated?.superlike
                : oldData.itemsAllocated?.superlike,
            twoXMemes:
              data.itemsAllocated?.twoXMemes >= 0
                ? data.itemsAllocated?.twoXMemes
                : oldData.itemsAllocated?.twoXMemes,
            readReceipt:
              data.itemsAllocated?.readReceipt >= 0
                ? data.itemsAllocated?.readReceipt
                : oldData.itemsAllocated?.readReceipt,
            rematch:
              data.itemsAllocated?.rematch >= 0
                ? data.itemsAllocated?.rematch
                : oldData.itemsAllocated?.rematch,
            candle:
              data.itemsAllocated?.candle >= 0
                ? data.itemsAllocated?.candle
                : oldData.itemsAllocated?.candle,
            chocolate:
              data.itemsAllocated?.chocolate >= 0
                ? data.itemsAllocated?.chocolate
                : oldData.itemsAllocated?.chocolate,
            crown:
              data.itemsAllocated?.crown >= 0
                ? data.itemsAllocated?.crown
                : oldData.itemsAllocated?.crown,
            notebook:
              data.itemsAllocated?.notebook >= 0
                ? data.itemsAllocated?.notebook
                : oldData.itemsAllocated?.notebook,
            tea:
              data.itemsAllocated?.tea >= 0
                ? data.itemsAllocated?.tea
                : oldData.itemsAllocated?.tea,
            thuglifeSpecs:
              data.itemsAllocated?.thuglifeSpecs >= 0
                ? data.itemsAllocated?.thuglifeSpecs
                : oldData.itemsAllocated?.thuglifeSpecs,
            tissueBox:
              data.itemsAllocated?.tissueBox >= 0
                ? data.itemsAllocated?.tissueBox
                : oldData.itemsAllocated?.tissueBox,
            aiMessage:
              data.itemsAllocated?.aiMessage >= 0
                ? data.itemsAllocated?.aiMessage
                : oldData.itemsAllocated?.aiMessage,
            rose:
              data.itemsAllocated?.rose >= 0
                ? data.itemsAllocated?.rose
                : oldData.itemsAllocated?.rose,
            aiCallSecond:
              data.itemsAllocated?.aiCallSecond >= 0
                ? data.itemsAllocated?.aiCallSecond
                : oldData.itemsAllocated?.aiCallSecond,
            undoSnooze:
              data.itemsAllocated?.undoSnooze >= 0
                ? data.itemsAllocated?.undoSnooze
                : oldData.itemsAllocated?.undoSnooze,
          };
          const itemsAvailable = {
            ...oldData.itemsAvailable,
            poke:
              data.itemsAvailable?.poke >= 0
                ? data.itemsAvailable?.poke
                : oldData.itemsAvailable?.poke,
            boostProfile:
              data.itemsAvailable?.boostProfile >= 0
                ? data.itemsAvailable?.boostProfile
                : oldData.itemsAvailable?.boostProfile,
            shortcutProfile:
              data.itemsAvailable?.shortcutProfile >= 0
                ? data.itemsAvailable?.shortcutProfile
                : oldData.itemsAvailable?.shortcutProfile,
            compliment:
              data.itemsAvailable?.compliment >= 0
                ? data.itemsAvailable?.compliment
                : oldData.itemsAvailable?.compliment,
            superlike:
              data.itemsAvailable?.superlike >= 0
                ? data.itemsAvailable?.superlike
                : oldData.itemsAvailable?.superlike,
            twoXMemes:
              data.itemsAvailable?.twoXMemes >= 0
                ? data.itemsAvailable?.twoXMemes
                : oldData.itemsAvailable?.twoXMemes,
            readReceipt:
              data.itemsAvailable?.readReceipt >= 0
                ? data.itemsAvailable?.readReceipt
                : oldData.itemsAvailable?.readReceipt,
            rematch:
              data.itemsAvailable?.rematch >= 0
                ? data.itemsAvailable?.rematch
                : oldData.itemsAvailable?.rematch,
            candle:
              data.itemsAvailable?.candle >= 0
                ? data.itemsAvailable?.candle
                : oldData.itemsAvailable?.candle,
            chocolate:
              data.itemsAvailable?.chocolate >= 0
                ? data.itemsAvailable?.chocolate
                : oldData.itemsAvailable?.chocolate,
            crown:
              data.itemsAvailable?.crown >= 0
                ? data.itemsAvailable?.crown
                : oldData.itemsAvailable?.crown,
            notebook:
              data.itemsAvailable?.notebook >= 0
                ? data.itemsAvailable?.notebook
                : oldData.itemsAvailable?.notebook,
            tea:
              data.itemsAvailable?.tea >= 0
                ? data.itemsAvailable?.tea
                : oldData.itemsAvailable?.tea,
            thuglifeSpecs:
              data.itemsAvailable?.thuglifeSpecs >= 0
                ? data.itemsAvailable?.thuglifeSpecs
                : oldData.itemsAvailable?.thuglifeSpecs,
            tissueBox:
              data.itemsAvailable?.tissueBox >= 0
                ? data.itemsAvailable?.tissueBox
                : oldData.itemsAvailable?.tissueBox,
            aiMessage:
              data.itemsAvailable?.aiMessage >= 0
                ? data.itemsAvailable?.aiMessage
                : oldData.itemsAvailable?.aiMessage,
            rose:
              data.itemsAvailable?.rose >= 0
                ? data.itemsAvailable?.rose
                : oldData.itemsAvailable?.rose,
            aiCallSecond:
              data.itemsAvailable?.aiCallSecond >= 0
                ? data.itemsAvailable?.aiCallSecond
                : oldData.itemsAvailable?.aiCallSecond,
            undoSnooze:
              data.itemsAvailable?.undoSnooze >= 0
                ? data.itemsAvailable?.undoSnooze
                : oldData.itemsAvailable?.undoSnooze,
          };
          const premiumDetails = {
            ...oldData.premiumDetails,
            availableOn: data.premiumDetails?.availableOn
              ? data.premiumDetails?.availableOn
              : oldData.premiumDetails?.availableOn,
            subscriptionEndDate: data.premiumDetails?.subscriptionEndDate
              ? data.premiumDetails?.subscriptionEndDate
              : oldData.premiumDetails?.subscriptionEndDate,
            subscriptionStartDate: data.premiumDetails?.subscriptionStartDate
              ? data.premiumDetails?.subscriptionStartDate
              : oldData.premiumDetails?.subscriptionStartDate,
            validityType: data.premiumDetails?.validityType
              ? data.premiumDetails?.validityType
              : oldData.premiumDetails?.validityType,
            entitlementId: data.premiumDetails?.entitlementId
              ? data.premiumDetails?.entitlementId
              : oldData.premiumDetails?.entitlementId,
            autoRenewEnabled: data.premiumDetails?.autoRenewEnabled
              ? data.premiumDetails?.autoRenewEnabled
              : oldData.premiumDetails?.autoRenewEnabled,
            renewalDate: data.premiumDetails?.renewalDate
              ? data.premiumDetails?.renewalDate
              : oldData.premiumDetails?.renewalDate,
            subscriptionName: data.premiumDetails?.subscriptionName
              ? data.premiumDetails?.subscriptionName
              : oldData.premiumDetails?.subscriptionName,
            skuId: data.premiumDetails?.skuId
              ? data.premiumDetails?.skuId
              : oldData.premiumDetails?.skuId,
            items: data.premiumDetails?.items
              ? data.premiumDetails?.items
              : oldData.premiumDetails?.items,
          };
          const itemsExpireAt = {
            ...(oldData.itemsExpireAt || {}),
          };
          return {
            ...oldData,
            itemsAvailable: itemsAvailable,
            itemsAllocated: itemsAllocated,
            premiumDetails: premiumDetails,
            itemsExpireAt: itemsExpireAt,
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
          reaction: payload.payload
            .status as UserAppConfig['firstSchmoozedYou']['reaction'],
        };
      }
      if (
        config &&
        config.userAppConfig.firstChatroomId === 'NA' &&
        payload.payload.screenType === 'SCHMOOZED_YOU'
      ) {
        localUserAppConfig['firstChatroomId'] = payload.matchId.toString();
      }

      if (
        config &&
        !config.userAppConfig.boostProfileIntroCardShown &&
        (products?.data.flowDetails[ProductFlow.PurchaseFlow]?.filter(
          (item) => item.productDetails[0].groupType === 'BOOST_PROFILE'
        ).length ?? 0) > 0
      ) {
        localUserAppConfig['boostProfileIntroCardShown'] = true;
        const bucket = 'boost_intro_card';
        const boostProfileIntroCard: MemeSwipeableItem = {
          id: -101,
          hasAudio: false,
          meta: '',
          score: 0,
          type: 'image',
          tags: [],
          bucket: bucket,
          thumbnailUrl: '',
          blurhash: '',
          contentUrl: '',
          isLastItem: false,
          shareThumbnailUrl: '',
          shareUrl: '',
          isPromo: false,
        };
        queryClient.setQueryData(
          QueryKeyGenerator.SwipeableMemes(),
          (oldData: SwipeableContentQueryData) => {
            if (!oldData) return oldData;
            if (oldData.list.some((item) => item.bucket === bucket)) {
              return oldData;
            }
            const updatedList = oldData.list.filter(
              (item) => item.bucket !== bucket
            );
            return {
              ...oldData,
              list: [
                ...updatedList.slice(0, 1),
                boostProfileIntroCard,
                ...updatedList.slice(1),
              ],
            };
          }
        );
      }

      if (Object.keys(localUserAppConfig).length > 0) {
        initMutation(localUserAppConfig);
      }

      if (!!config && !config.userAppConfig.adEvents['First Match Reaction']) {
        AnalyticsManager.registerAdsEvent(
          `first_match_reaction_${user?.gender.toLowerCase()}`
        );
        AnalyticsManager.sendAppEventToAdjust(
          user?.gender === 'Female'
            ? AdjustEventTokenEnum.MatchReactedFemale
            : AdjustEventTokenEnum.MatchReactedMale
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
