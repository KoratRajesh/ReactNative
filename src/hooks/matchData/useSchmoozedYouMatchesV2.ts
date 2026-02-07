import { AnalyticsManager, EventEnum } from '@managers';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';
import { useMemo } from 'react';

import { SyBucket } from '@api/v5/matches/types';
import { getSchmoozedYouBucketedMatches } from '@api';
import { useQueryClient } from '@providers';
import { useToPokeProfiles } from '@hooks/poke';

export type SchmoozedYouFilterFieldFlags = {
  isHometownUpdated: boolean; //Filled from SY if empty
  // isDatingIntentionsUpdated: boolean;
  // isReligiousBeliefUpdated: boolean;
  isHometownFetching: boolean; //Data fetching after fill
  // isDatingIntentionsFetching: boolean;
  // isReligiousBeliefFetching: boolean;
  isHometownChange: boolean; //Value edited by user
  // isDatingIntentionsChange: boolean;
  // isReligiousBeliefChange: boolean;
};

type APIResponse = Awaited<ReturnType<typeof getSchmoozedYouBucketedMatches>>;
type QueryData = APIResponse['data'];
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

let hasSentInitialRefresh = false;

const useSchmoozedYouMatchesV2 = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const { data: pokeProfilesData } = useToPokeProfiles();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const logAnalyticsEvent = (buckets: SyBucket[], refreshCondition: string) => {
    // const totalRemainingCount = buckets.reduce(
    //   (acc, bucket) => acc + bucket.remainingCount,
    //   0
    // );
    const totalMatches = buckets.reduce(
      (acc, bucket) => acc + bucket.matches.length,
      0
    );
    const pokedProfiles_u2 = buckets.reduce(
      (acc, bucket) =>
        acc +
        bucket.matches.filter((match) => match.matchUserActions?.pokeNote)
          .length,
      0
    );

    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Refresh Matches',
      properties: {
        refresh_condition: refreshCondition,
        // total_remaining_count: totalRemainingCount,
        total_matches: totalMatches,
        total_u2_pokes: pokedProfiles_u2,
        total_poke_profiles: pokeProfiles?.length,
      },
    });
  };

  const updateQuery = () => {
    queryClient.setQueryData<SchmoozedYouFilterFieldFlags>(
      QueryKeyGenerator.SchmoozedYouFilterField(),
      (prev: SchmoozedYouFilterFieldFlags) => {
        return {
          ...prev,
          isDatingIntentionsFetching: false,
          isHometownFetching: false,
          isReligiousBeliefFetching: false,
        };
      }
    );
  };

  const query = useQuery({
    queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const filterKey = primitiveStorage.getString(
        MetaInfoStorageKeys.SYFilter
      );

      const queryData = queryClient.getQueryData<QueryData>(
        QueryKeyGenerator.SchmoozedYouBucketedMatches()
      );

      let backendFilterKey = '';
      if (queryData) {
        backendFilterKey =
          queryData?.filterConfig.filters.find(
            (filter) => filter.key === filterKey
          )?.backendFilterKey ?? '';
      }
      const refetchCondition =
        primitiveStorage.getString(MetaInfoStorageKeys.SYRefetchCondition) ??
        '';

      const isFirstCall = !hasSentInitialRefresh;
      const { data } = await getSchmoozedYouBucketedMatches({
        authToken: authToken,
        refresh_buckets: [0],
        filter: backendFilterKey,
        app_requested_refresh:
          refetchCondition === 'refetch' || isFirstCall || !queryData,
      });

      if (refetchCondition) {
        logAnalyticsEvent(data.bucketedSyMatches, refetchCondition);
        primitiveStorage.delete(MetaInfoStorageKeys.SYRefetchCondition);
      } else if (!hasSentInitialRefresh) {
        logAnalyticsEvent(data.bucketedSyMatches, 'others');
        hasSentInitialRefresh = true;
      }

      updateQuery();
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
