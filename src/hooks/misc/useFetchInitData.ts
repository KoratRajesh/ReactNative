import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { getInitData } from '@api';

import { Logger, QueryKeyGenerator } from '@utils';
import { InitData } from '@types';
import { useAuth, useSignInStatus } from '../auth';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

interface Options<TData>
  extends Omit<
    UseQueryOptions<InitData, unknown, TData>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: InitData) => TData;
}

const useFetchInitData = <T = InitData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const clearAuthData = useAuth((auth) => auth.clearAuthData);
  const { isSignedIn } = useSignInStatus();

  const initQuery = useQuery({
    queryKey: QueryKeyGenerator.InitData(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated');
      }
      const data = await getInitData({ authToken });
      const cloudinaryData = data?.credentials.cloudinary ?? {};
      const serializedData = JSON.stringify(cloudinaryData);
      primitiveStorage.set(MetaInfoStorageKeys.CloudinaryKeys, serializedData);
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

export default useFetchInitData;
