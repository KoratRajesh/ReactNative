import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '@hooks';

import { getIOSNotificationPreferences } from '@api';
import { Platform } from 'react-native';

type ApiReturnType = ReturnType<typeof getIOSNotificationPreferences>;
export type CommunityNotifications = Awaited<ApiReturnType>;

type BaseOptions = Omit<
  UseQueryOptions<
    CommunityNotifications,
    unknown,
    CommunityNotifications,
    string[]
  >,
  'queryKey' | 'queryFn' | 'select'
>;

const useFetchCommunityNotifications = ({ ...options }: BaseOptions) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const communitiesQuery = useQuery({
    queryKey: QueryKeyGenerator.CommunityNotifications(),
    queryFn: async () => {
      if (!authToken) throw Error('not authorized');
      const response = await getIOSNotificationPreferences({
        authToken,
      });
      return response;
    },
    enabled: isSignedIn && Platform.OS === 'ios',
    staleTime: 5 * 1000 * 60,
    cacheTime: 5 * 1000 * 60,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: () => {
      Logger.error({
        error: new Error('Failed to fetch communities'),
      });
    },
    ...options,
  });

  return communitiesQuery;
};

export default useFetchCommunityNotifications;
