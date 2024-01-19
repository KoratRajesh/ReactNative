import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth } from '../auth';

import { fetchUgcProfile } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    cacheTime: 1000 * 60 * 5,
    staleTime: Infinity,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch ugc profile', { cause: error }),
      });
    },
    ...options,
  });

  return fetchUgcProfileQuery;
};

export default useFetchUgcProfile;

export type { ApiReturnType as UgcProfileQueryData };
