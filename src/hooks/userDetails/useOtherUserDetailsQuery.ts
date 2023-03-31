import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getUserProfile } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

import type { UserProfile } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

// TODO: Change `UserProfile` to `MatchProfile` and other profile types.
interface Options<TData>
  extends Omit<
    UseQueryOptions<UserProfile, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: UserProfile) => TData;
  userId: number;
}

const useOtherUserDetailsQuery = <T = UserProfile>({
  userId,
  onError,
  ...options
}: Options<T>) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const otherUserDetailsQuery = useQuery({
    queryKey: QueryKeyGenerator.OtherUser(userId),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await getUserProfile({
        authToken,
        userId,
        abortSignal: signal,
      });
      return data;
    },
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error(
          `Failed to fetch other user data (User ID: ${userId})`,
          { cause: error }
        ),
      });
    },
    ...options,
  });

  return otherUserDetailsQuery;
};

export default useOtherUserDetailsQuery;
