import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import { AppAssetsData } from '@types';
import { getAppAssets } from '@api';

interface Options<TData>
  extends Omit<
    UseQueryOptions<AppAssetsData, unknown, TData>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: AppAssetsData) => TData;
}

const useAppAssets = <T = AppAssetsData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const initQuery = useQuery({
    queryKey: QueryKeyGenerator.AppAssetsData(),
    queryFn: async () => {
      const data = await getAppAssets();
      return data;
    },
    cacheTime: Infinity,
    enabled: true,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: (count: number, error: Error) => {
      console.log('count is', count, error);
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    staleTime: Infinity,
    onError: (error: Error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch self init data'),
      });
    },
    ...options,
  });

  return initQuery;
};

export default useAppAssets;
