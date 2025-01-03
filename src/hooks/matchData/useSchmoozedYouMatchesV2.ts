import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getSchmoozedYouBucketedMatches } from '@api';
import { useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import useFetchSYFilters from './useFetchSYFilters';

type APIResponse = Awaited<ReturnType<typeof getSchmoozedYouBucketedMatches>>;
type QueryData = APIResponse['data'];
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}
type APIParams = Parameters<typeof getSchmoozedYouBucketedMatches>[0];
type RefetchParams = Omit<APIParams, 'authToken'>;

const useSchmoozedYouMatchesV2 = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const hasSentRefreshEvent = useRef(false);
  const { data: onlyVerifiedProfiles } = useFetchSYFilters({
    select: (data) => data.onlyVerifiedProfiles,
  });
  const currentParams = useRef<RefetchParams>({
    refresh_buckets: [0],
    onlyVerifiedProfiles: onlyVerifiedProfiles ?? false,
  });

  const logAnalyticsEvent = (data: QueryData, refreshCondition: string) => {
    const totalRemainingCount = data.bucketedSyMatches.reduce(
      (acc, bucket) => acc + bucket.remainingCount,
      0
    );
    const totalMatches = data.bucketedSyMatches.reduce(
      (acc, bucket) => acc + bucket.matches.length,
      0
    );

    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Refresh Matches',
      properties: {
        refresh_condition: refreshCondition,
        total_remaining_count: totalRemainingCount,
        total_matches: totalMatches,
      },
    });
  };

  const query = useQuery({
    queryKey: QueryKeyGenerator.SchmoozedYouBucketedMatches(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const { data } = await getSchmoozedYouBucketedMatches({
        authToken: authToken,
        refresh_buckets: currentParams.current.refresh_buckets,
        onlyVerifiedProfiles:
          currentParams.current.onlyVerifiedProfiles ?? false,
      });
      if (!hasSentRefreshEvent.current) {
        logAnalyticsEvent(data, 'others');
        hasSentRefreshEvent.current = true;
      } else {
        const refetchCondition = primitiveStorage.getString(
          MetaInfoStorageKeys.SYRefetchCondition
        );

        if (!refetchCondition) {
          return;
        }

        logAnalyticsEvent(data, refetchCondition);
        primitiveStorage.delete(MetaInfoStorageKeys.SYRefetchCondition);
      }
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

  const refetchWithParams = async (params?: RefetchParams) => {
    if (params) {
      currentParams.current = {
        ...currentParams.current,
        ...params,
      };
    }
    return query.refetch();
  };

  return {
    ...query,
    refetchWithParams,
  };
};

export default useSchmoozedYouMatchesV2;
export type { QueryData as SchmoozedYouMatchesV2QueryData };
