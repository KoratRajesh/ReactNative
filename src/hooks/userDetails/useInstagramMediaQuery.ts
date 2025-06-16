import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth } from '../auth';

import { getInstagramMedia } from '@api';
import { QueryKeyGenerator } from '@utils';
import { useInstagramTokenQuery } from '@hooks';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type FetchInstagramMediaAPI = typeof getInstagramMedia;
type InstaMediaData = Awaited<ReturnType<FetchInstagramMediaAPI>>;
type InstagramMediaItem = InstaMediaData['data'][0];
const useInstagramMediaQuery = () => {
  const authToken = useAuth((auth) => auth.token);

  const { isLoading, data: accessToken } = useInstagramTokenQuery({});

  const instagramQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.InstagramMedia(),
    queryFn: async ({ pageParam = '' }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return await getInstagramMedia({
        accessToken: accessToken ?? '',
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
    enabled: !isLoading,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
  });

  return instagramQuery;
};

export default useInstagramMediaQuery;
export type { InstaMediaData, InstagramMediaItem };
