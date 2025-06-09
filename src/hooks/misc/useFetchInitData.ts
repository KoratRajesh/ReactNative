import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useQuery, QueryOptions } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { InitData } from '@types';
import { getInitData } from '@api';

type UseFetchInitDataOptions<TData extends InitData> = Omit<
  QueryOptions<InitData, Error, TData>,
  'queryKey' | 'queryFn' | 'gcTime' | 'select'
> & {
  onError?: (error: Error) => void;
};

const useFetchInitData = <T extends InitData = InitData>({
  onError,
  ...options
}: UseFetchInitDataOptions<T> = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const clearAuthData = useAuth((auth) => auth.clearAuthData);
  const { isSignedIn } = useSignInStatus();

  const query = useQuery<InitData, Error, T>({
    queryKey: QueryKeyGenerator.InitData(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated');
      }

      try {
        const data = await getInitData({ authToken });
        const cloudinaryData = data?.credentials.cloudinary ?? {};
        const serializedData = JSON.stringify(cloudinaryData);
        primitiveStorage.set(
          MetaInfoStorageKeys.CloudinaryKeys,
          serializedData
        );
        return data;
      } catch (err) {
        const error = err as Error;

        if (onError) {
          onError(error);
        }

        if (error.message === 'Unauthorized') {
          clearAuthData();
        }

        Logger.error({
          error: new Error('Failed to fetch self init data'),
        });

        throw error; // Important to re-throw for the query to handle failure
      }
    },
    gcTime: Infinity,
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: (count: number, error: Error) => retryCondition(count, error),
    retryDelay: (failureCount: number, error: Error) =>
      retryDelayCondition(failureCount, error),
    staleTime: Infinity,
    ...options,
  });

  return query;
};

export default useFetchInitData;
