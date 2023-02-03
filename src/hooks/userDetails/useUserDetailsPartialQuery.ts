import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getUserProfile } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

import { UserProfile } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type Options<T> = RequireKeys<
  Omit<
    UseQueryOptions<UserProfile, unknown, T, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime'
  >,
  'select'
>;

/**
 * TODO: Investigate whether `useUserDetailsQuery` can be used with selectors instead and
 * this can be laid to rest.
 */
const useUserDetailsPartialQuery = <T>({ onError, ...options }: Options<T>) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const userDetailsQuery = useQuery({
    queryKey: QueryKeyGenerator.SelfUser(),
    queryFn: ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return getUserProfile({ authToken, abortSignal: signal });
    },
    cacheTime: Infinity,
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch self user data', { cause: error }),
      });
    },
    ...options,
  });

  return userDetailsQuery;
};

export default useUserDetailsPartialQuery;
