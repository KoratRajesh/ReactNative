import { QueryKeyGenerator, retryCondition, retryDelayCondition } from '@utils';
import { useAuth, useSignInStatus } from '../auth';

import { Platform } from 'react-native';
import { createChannelGroups } from '@api';
import { useQuery } from '@tanstack/react-query';

const useNotificationChannelQuery = () => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const channelQuery = useQuery({
    queryKey: QueryKeyGenerator.NotificationChannels(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await createChannelGroups({
        authToken,
      });
      return data;
    },
    keepPreviousData: true,
    enabled: isSignedIn && Platform.OS === 'android',
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
  });

  return channelQuery;
};

export default useNotificationChannelQuery;
