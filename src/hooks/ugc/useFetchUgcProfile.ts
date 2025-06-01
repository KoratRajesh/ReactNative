import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import { fetchUgcProfile } from '@api';
import { useAuth } from '../auth';
import { useFetchInitData } from '@hooks/misc';

type ApiReturnType = Awaited<ReturnType<typeof fetchUgcProfile>>;

interface Options<TData>
  extends Omit<
    UseQueryOptions<ApiReturnType, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: ApiReturnType) => TData;
}

const useFetchUgcProfile = <T = ApiReturnType>({
  onError,
  ...options
}: Options<T>) => {
  const authToken = useAuth((auth) => auth.token);
  const { data: ugcTncAccepted = false } = useFetchInitData({
    select: (data) => data.userAppConfig.ugcTncAccepted,
  });
  const fetchUgcProfileQuery = useQuery({
    queryKey: QueryKeyGenerator.UgcProfile(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await fetchUgcProfile({
        authToken,
      });
      return data;
    },
    enabled: ugcTncAccepted,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    cacheTime: 1000 * 60 * 5,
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

export default useFetchUgcProfile;

export type { ApiReturnType as UgcProfileQueryData };
