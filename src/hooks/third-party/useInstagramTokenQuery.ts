import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getInstagramAccessToken } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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
    retry: REQUEST_RETRY_COUNT,
    staleTime: Infinity,
    cacheTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch artist list', { cause: error }),
      });
    },
    ...options,
  });

  return useInstagramTokenQuery;
};

export default useInstagramTokenQuery;
