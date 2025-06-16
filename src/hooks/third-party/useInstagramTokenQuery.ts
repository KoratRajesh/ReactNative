import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getInstagramAccessToken } from '@api';

type BaseOptions = Omit<
  UseQueryOptions<string, unknown, string, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useInstagramTokenQuery = ({ onError, ...options }: BaseOptions) => {
  const authToken = useAuth((auth) => auth.token);

  const { isSignedIn } = useSignInStatus();

  const useInstagramTokenQuery = useQuery({
    queryKey: QueryKeyGenerator.InstagramToken(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await getInstagramAccessToken({
        authToken,
      });

      return data.access_token;
    },
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    keepPreviousData: true,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    staleTime: Infinity,
    cacheTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch artist list'),
      });
    },
    ...options,
  });

  return useInstagramTokenQuery;
};

export default useInstagramTokenQuery;
