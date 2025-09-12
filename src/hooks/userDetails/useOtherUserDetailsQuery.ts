import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { OtherProfile } from '@types';
import { getOtherUserProfile } from '@api';

interface Options<TData>
  extends Omit<
    UseQueryOptions<OtherProfile, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: OtherProfile) => TData;
  userId: number;
}

const useOtherUserDetailsQuery = <T = OtherProfile>({
  userId,
  onError,
  ...options
}: Options<T>) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const otherUserDetailsQuery = useQuery({
    queryKey: QueryKeyGenerator.OtherUser(userId),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (!userId) {
        throw new Error('Invalid user ID');
      }

      const data = await getOtherUserProfile({
        authToken,
        userId,
      });
      return data;
    },
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    staleTime: Infinity,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error(
          `Failed to fetch other user data (User ID: ${userId})`
        ),
      });
    },
    ...options,
  });

  return otherUserDetailsQuery;
};

export default useOtherUserDetailsQuery;
