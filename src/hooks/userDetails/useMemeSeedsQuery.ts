import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getMemeSeedCollection } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type GetMemeSeedCollectionAPI = typeof getMemeSeedCollection;
type SeedCollectionData = Awaited<ReturnType<GetMemeSeedCollectionAPI>>;

interface Options<TData>
  extends Omit<
    UseQueryOptions<SeedCollectionData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: SeedCollectionData) => TData;
}

const useMemeSeedsQuery = <T = SeedCollectionData>(options?: Options<T>) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const memeSeedsQuery = useQuery({
    queryKey: QueryKeyGenerator.SelfUserMemeSeeds(),
    queryFn: ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return getMemeSeedCollection({ authToken, abortSignal: signal });
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) =>
      Logger.error({
        error: new Error('Failed to fetch meme seeds', { cause: error }),
      }),
    ...options,
  });

  return memeSeedsQuery;
};

export default useMemeSeedsQuery;
export type { SeedCollectionData };
