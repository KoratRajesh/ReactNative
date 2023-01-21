import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getMemeSeedCollection } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type GetMemeSeedCollectionAPI = typeof getMemeSeedCollection;
type ApiReturnType = ReturnType<GetMemeSeedCollectionAPI>;
type MemeSeedsCollectionItem = Awaited<ApiReturnType>[0];

type Options = Omit<
  UseQueryOptions<MemeSeedsCollectionItem[]>,
  'queryKey' | 'queryFn' | 'cacheTime'
>;

const useMemeSeedsQuery = (options?: Options) => {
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
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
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
export type { MemeSeedsCollectionItem };
