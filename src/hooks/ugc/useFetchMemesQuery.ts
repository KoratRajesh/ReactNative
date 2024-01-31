import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { fetchUgcMemes } from '@api';
import { QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;
const LIMIT = 10;
type FetchMemesAPI = typeof fetchUgcMemes;
type MemesData = Awaited<ReturnType<FetchMemesAPI>>;

const useFetchMemesQuery = ({ publishSection }: { publishSection: number }) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const memesQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.MyMemes(publishSection),
    queryFn: async ({ pageParam = 1 }) => {
      const offset = Math.max(0, (pageParam - 1) * LIMIT);
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await fetchUgcMemes({
        authToken,
        limit: LIMIT,
        offset,
        publishSection,
      });
      if (publishSection === 1) {
        console.log(data.profileUgcMemes.totalCount);
        return data.profileUgcMemes;
      } else {
        return data.memeverseUgcMemes;
      }
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.items.length === 0) {
        return false;
      }
      const nextPageIndex = allPages.length + 1;
      return nextPageIndex;
    },
    keepPreviousData: true,
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
  });

  return memesQuery;
};

export default useFetchMemesQuery;
export type { MemesData };
