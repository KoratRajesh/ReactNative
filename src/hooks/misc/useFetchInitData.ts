import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { InitData } from '@types';
import { getInitData } from '@api';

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
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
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
