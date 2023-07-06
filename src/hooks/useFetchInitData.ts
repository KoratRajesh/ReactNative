import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { getInitData } from '@api';

import { Logger, QueryKeyGenerator } from '@utils';
import { InitData } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

interface Options<TData>
  extends Omit<
    UseQueryOptions<InitData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: InitData) => TData;
}

const useFetchInitData = <T = InitData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const initQuery = useQuery({
    queryKey: QueryKeyGenerator.InitData(),
    queryFn: async () => {
      const data = await getInitData();
      return data;
    },
    cacheTime: Infinity,
    enabled: true,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    staleTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch self init data', { cause: error }),
      });
    },
    ...options,
  });

  return initQuery;
};

export default useFetchInitData;
