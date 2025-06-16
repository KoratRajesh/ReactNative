import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth } from '../auth';
import { fetchUgcFcLeaderboardData } from '@api/v1/ugc';
import useFetchUgcProfile from './useFetchUgcProfile';
import { useFetchInitData } from '@hooks/misc';

type ApiReturnType = Awaited<ReturnType<typeof fetchUgcFcLeaderboardData>>;

interface Options<TData>
  extends Omit<
    UseQueryOptions<ApiReturnType, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: ApiReturnType) => TData;
}

const useFetchFcLeaderboardData = <T = ApiReturnType>({
  onError,
  ...options
}: Options<T>) => {
  const { data } = useFetchUgcProfile({});
  const authToken = useAuth((auth) => auth.token);
  const { data: ugcTncAccepted = false } = useFetchInitData({
    select: (data) => data.userAppConfig.ugcTncAccepted,
  });
  const fetchUgcProfileQuery = useQuery({
    queryKey: QueryKeyGenerator.UgcFcLeaderboard(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await fetchUgcFcLeaderboardData({
        authToken,
      });
      return data;
    },
    enabled: ugcTncAccepted && data?.ugcUser.type === 'UGC_FEATURED_CREATOR',
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    cacheTime: Infinity,
    staleTime: Infinity,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch ugc profile'),
      });
    },
    ...options,
  });

  return fetchUgcProfileQuery;
};

export default useFetchFcLeaderboardData;

export type { ApiReturnType as UgcProfileQueryData };
