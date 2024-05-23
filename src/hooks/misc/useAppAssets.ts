import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { getAppAssets } from '@api';

import { Logger, QueryKeyGenerator } from '@utils';
import { AppAssetsData } from '@types';
import { useAuth, useSignInStatus } from '../auth';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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
  const authToken = useAuth((auth) => auth.token);
  const clearAuthData = useAuth((auth) => auth.clearAuthData);
  const { isSignedIn } = useSignInStatus();

  const initQuery = useQuery({
    queryKey: QueryKeyGenerator.AppAssetsData(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated');
      }
      const data = await getAppAssets({ authToken });
      return data;
    },
    cacheTime: Infinity,
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    staleTime: Infinity,
    onError: (error: Error) => {
      if (onError) {
        onError(error);
      }

      if (error.message === 'Unauthorized') {
        clearAuthData();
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
