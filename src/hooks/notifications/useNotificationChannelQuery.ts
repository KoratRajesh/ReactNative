import { useQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { createChannelGroups } from '@api';
import { QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
  });

  return channelQuery;
};

export default useNotificationChannelQuery;
