import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';

import { getShortcutPendingMatches } from '@api';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

type APIResponse = Awaited<ReturnType<typeof getShortcutPendingMatches>>;

export type MemeInsightQueryData = {
  pageParams: unknown[];
  pages: APIResponse[];
};

const usePaginatedShortcutMatchQuery = ({
  enabled = true,
}: {
  enabled?: boolean;
}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const limit = 3;
  if (!authToken) {
    throw new Error('User not authenticated!');
  }

  return useInfiniteQuery({
    queryKey: QueryKeyGenerator.ShortcutPendingMatches(),
    queryFn: async ({ pageParam }) => {
      const response = await getShortcutPendingMatches({
        authToken,
        after: pageParam ?? undefined,
        limit: limit,
      });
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
      const lastItem =
        lastPage.pendingMatchList?.[lastPage.pendingMatchList.length - 1];
      return lastItem?.createdAtCache ?? undefined;
    },
    enabled: enabled && isSignedIn,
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
