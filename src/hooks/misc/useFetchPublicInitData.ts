import { Logger, QueryKeyGenerator } from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import Constants from 'expo-constants';
import { InitDataPublic } from '@types';
import { getPublicInitData } from '@api';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

interface Options<TData>
  extends Omit<
    UseQueryOptions<InitDataPublic, unknown, TData>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: InitDataPublic) => TData;
}

const useFetchPublicInitData = <T = InitDataPublic>({
  onError,
  ...options
}: Options<T> = {}) => {
  const initQuery = useQuery({
    queryKey: QueryKeyGenerator.PublicInitData(),
    queryFn: async () => {
      const data = await getPublicInitData();
      const serializedData = JSON.stringify(data);
      primitiveStorage.set(MetaInfoStorageKeys.PublicKeys, serializedData);
      return data;
    },
    cacheTime: Infinity,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    staleTime: Infinity,
    onError: (error: Error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch public init data'),
      });
    },
    ...options,
  });

  return initQuery;
};

export default useFetchPublicInitData;
