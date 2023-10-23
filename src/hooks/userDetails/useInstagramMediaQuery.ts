import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getInstagramMedia } from '@api';
import { QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type FetchInstagramMediaAPI = typeof getInstagramMedia;
type InstaMediaData = Awaited<ReturnType<FetchInstagramMediaAPI>>;
type InstagramMediaItem = InstaMediaData['data'][0];
const useInstagramMediaQuery = () => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const bookamrkQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.InstagramMedia(),
    queryFn: async ({ pageParam = '' }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return await getInstagramMedia({
        accessToken:
          'IGQWROR21kaUMwQi1ucW1PZAVNEdmZAyREVhTWxPNGxxVld0dlVEdEo3bVJINm9pUlJUMDQ4czdHUHc5NENnOUNnRUR1elc1QkZAucWkyMXhKNFpkSHVkb3NGaVFMNVhMR2o2WFpDUndqZAnJVQQZDZD',
        pageCursor: pageParam === '' ? null : pageParam,
      });
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage.paging) return;

      return lastPage.paging.cursors.after;
    },
    onError: (error) => {
      console.log(error);
    },
    keepPreviousData: true,
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
  });

  return bookamrkQuery;
};

export default useInstagramMediaQuery;
export type { InstaMediaData, InstagramMediaItem };
