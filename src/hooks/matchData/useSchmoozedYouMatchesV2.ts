// import { AnalyticsManager, EventEnum } from '@managers';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { SchmoozedYouCacheData } from './useSchmoozedYouCache';
// import { SyBucket } from '@api/v5/matches/types';
import { getSchmoozedYouBucketedMatches } from '@api';
import { useMemo } from 'react';
import { useQueryClient } from '@providers';

// import { useToPokeProfiles } from '@hooks/poke';

export type SchmoozedYouFilterFieldFlags = {
  isHometownUpdated: boolean; //Filled from SY if empty
  isHometownFetching: boolean; //Data fetching after fill
  isHometownChange: boolean; //Value edited by user
};

type APIResponse = Awaited<ReturnType<typeof getSchmoozedYouBucketedMatches>>;
type QueryData = APIResponse['data'];
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  filterKey?: string;
}

let hasAlignedSession = false;
let hasSentInitialRefresh = false;

const useSchmoozedYouMatchesV2 = <T = QueryData>({
  onError,
  filterKey: propFilterKey,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  // const { data: pokeProfilesData } = useToPokeProfiles();
  // const pokeProfiles = useMemo(
  //   () => pokeProfilesData?.suggestions,
  //   [pokeProfilesData]
  // );
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  // Align session to 'all' once per app execution
  if (!hasAlignedSession) {
    hasAlignedSession = true;
    primitiveStorage.set(MetaInfoStorageKeys.SYFilter, 'all');
  }

  // const logAnalyticsEvent = (buckets: SyBucket[], refreshCondition: string) => {
  //   const totalMatches = buckets.reduce(
  //     (acc, bucket) => acc + bucket.matches.length,
  //     0
  //   );
  //   const pokedProfiles_u2 = buckets.reduce(
  //     (acc, bucket) =>
  //       acc +
  //       bucket.matches.filter((match) => match.matchUserActions?.pokeNote)
  //         .length,
  //     0
  //   );

  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.SchmoozedYouScreen,
  //     eventName: 'Refresh Matches',
  //     properties: {
  //       refresh_condition: refreshCondition,
  //       total_matches: totalMatches,
  //       total_u2_pokes: pokedProfiles_u2,
  //       total_poke_profiles: pokeProfiles?.length,
  //     },
  //   });
  // };

  const handleHardRefresh = (currentFilter: string) => {
    // Clear all other cached SchmoozedYouBucketedMatches queries to ensure freshness
    const allQueries = queryClient.getQueryCache().findAll({
      queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
    });

    allQueries.forEach((query) => {
      const qKey = query.queryKey;
      // Index 3 is the filterKey: ['match', 'schmoozedYou', 'bucketed', filterKey]
      if (qKey[3] !== currentFilter) {
        queryClient.removeQueries({ queryKey: qKey });
      }
    });

    // Also clear SchmoozedYouCache for recent matches to ensure fresh state
    queryClient.setQueryData(
      QueryKeyGenerator.SchmoozedYouCache(),
      (prev: SchmoozedYouCacheData) => {
        if (!prev) return prev;
        return {
          ...prev,
          recentMatches: [],
        };
      }
    );
  };

  const updateQueryFieldFlags = () => {
    queryClient.setQueryData<SchmoozedYouFilterFieldFlags>(
      QueryKeyGenerator.SchmoozedYouFilterField(),
      (prev: SchmoozedYouFilterFieldFlags) => {
        return {
          ...prev,
          isHometownFetching: false,
        };
      }
    );
  };

  const storedFilter = primitiveStorage.getString(MetaInfoStorageKeys.SYFilter);

  const filterKey = useMemo(() => {
    if (propFilterKey) return propFilterKey;
    // We already aligned storage to 'all' above, so this will naturally be 'all'
    return storedFilter ?? 'all';
  }, [propFilterKey, storedFilter]);

  const query = useQuery({
    queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(filterKey),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const queryData = queryClient.getQueryData<QueryData>(
        QueryKeyGenerator.SchmoozedYouBucketedMatches(filterKey)
      );

      // Extract backendFilterKey from cache if possible
      let backendFilterKey = '';
      if (queryData) {
        backendFilterKey =
          queryData?.filterConfig.filters.find(
            (filter) => filter.key === filterKey
          )?.backendFilterKey ?? '';
      }

      if (!backendFilterKey) {
        const allCachedQueries = queryClient.getQueryCache().findAll({
          queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
        });

        for (const cachedQuery of allCachedQueries) {
          const cachedData = cachedQuery.state.data as QueryData;
          if (cachedData?.filterConfig?.filters) {
            const foundFilter = cachedData.filterConfig.filters.find(
              (f) => f.key === filterKey
            );
            if (foundFilter?.backendFilterKey) {
              backendFilterKey = foundFilter.backendFilterKey;
              break;
            }
          }
        }
      }

      const refetchCondition =
        primitiveStorage.getString(MetaInfoStorageKeys.SYRefetchCondition) ??
        '';

      // Atomic delete to prevent concurrent refresh calls
      if (refetchCondition) {
        primitiveStorage.delete(MetaInfoStorageKeys.SYRefetchCondition);
      }

      const shouldSendRefresh = !hasSentInitialRefresh;
      if (shouldSendRefresh) {
        hasSentInitialRefresh = true;
      }

      const finalBackendFilterKey = !backendFilterKey
        ? filterKey
        : backendFilterKey;

      const { data } = await getSchmoozedYouBucketedMatches({
        authToken: authToken,
        filter_chip: finalBackendFilterKey,
        app_requested_refresh:
          refetchCondition === 'refetch' || shouldSendRefresh,
      });

      // Handle hard refresh or refetch by clearing other caches
      if (data.appShouldHardRefresh || refetchCondition === 'refetch') {
        handleHardRefresh(filterKey);
      }

      // if (refetchCondition) {
      //   logAnalyticsEvent(data.bucketedSyMatches, refetchCondition);
      // } else if (shouldSendRefresh) {
      //   logAnalyticsEvent(data.bucketedSyMatches, 'others');
      // }

      updateQueryFieldFlags();
      // const userIds = data.bucketedSyMatches.flatMap((bucket) =>
      //   bucket.matches.map((match) => match.otherUserProfile.userId)
      // );
      // await getDataForUserIds(Array.from(new Set(userIds)));
      return data;
    },

    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    staleTime: Infinity,
    cacheTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({ error: error as Error });
    },
    ...options,
  });

  return query;
};

export default useSchmoozedYouMatchesV2;
export type { QueryData as SchmoozedYouMatchesV2QueryData };
