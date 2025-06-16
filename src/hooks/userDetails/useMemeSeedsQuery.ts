import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getMemeSeedCollection } from '@api';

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
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: () =>
      Logger.error({
        error: new Error('Failed to fetch meme seeds'),
      }),
    ...options,
  });

  return memeSeedsQuery;
};

export default useMemeSeedsQuery;
export type { SeedCollectionData };
