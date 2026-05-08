import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { useAuth, useSignInStatus } from '../auth';

import { getShortcutPendingMatches } from '@api';
import { useUserDetailsQuery } from '@hooks/userDetails';
import { useInfiniteQuery } from '@tanstack/react-query';
import useSchmoozedYouDataHandler from './useSchmoozedYouDataHandler';

type APIResponse = Awaited<ReturnType<typeof getShortcutPendingMatches>>;
export type ShortcutProfilesQueryData = {
  pageParams: unknown[];
  pages: APIResponse[];
};

const usePaginatedShortcutMatchQuery = ({
  enabled = true,
}: { enabled?: boolean } = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const { data: userData } = useUserDetailsQuery({});
  const { addProfilesToCache } = useSchmoozedYouDataHandler();
  const limit = 50;
  if (!authToken) {
    throw new Error('User not authenticated!');
  }

  return useInfiniteQuery({
    queryKey: QueryKeyGenerator.ShortcutPendingMatches(),
    queryFn: async ({ pageParam }) => {
      const response = await getShortcutPendingMatches({
        authToken,
        offset: pageParam ?? undefined,
        limit: limit,
      });
      addProfilesToCache(response.pendingMatchList);
      return response;
    },
    getNextPageParam: (lastPage, allPages) => {
      const accumulatedProfiles = allPages.flatMap(
        (p) => p.pendingMatchList ?? []
      );
      const totalFetched = accumulatedProfiles.length;
      const totalAvailable = lastPage.pendingMatchesTotalCount;
      if (totalFetched >= totalAvailable) {
        return undefined;
      }
      return totalFetched ?? undefined;
    },
    enabled: isSignedIn && enabled && userData.gender === 'Male',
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
    onError: (error) => {
      console.log(error);
      Logger.error({
        error: new Error(`Failed to fetch shortcut profiles`),
      });
    },
  });
};

export default usePaginatedShortcutMatchQuery;
