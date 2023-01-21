import { useEffect } from 'react';
import Constants from 'expo-constants';

import { useQueryClient } from '@providers';
import { useAuth } from '../auth';

import { getMemeSeedCollection } from '@api';
import { QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

const useMemeSeedsPrefetcher = () => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  useEffect(() => {
    queryClient.prefetchQuery({
      queryKey: QueryKeyGenerator.SelfUserMemeSeeds(),
      queryFn: ({ signal }) => {
        if (!authToken) {
          throw new Error('User not authenticated!');
        }

        return getMemeSeedCollection({ authToken, abortSignal: signal });
      },
      cacheTime: 5 * 60 * 1000,
      retry: REQUEST_RETRY_COUNT,
      staleTime: 5 * 60 * 1000,
      retryDelay: (failureCount) => failureCount * 1000,
    });

    return () => {
      queryClient.cancelQueries({
        queryKey: QueryKeyGenerator.SelfUserMemeSeeds(),
      });
    };
  }, [authToken, queryClient]);
};

export default useMemeSeedsPrefetcher;
