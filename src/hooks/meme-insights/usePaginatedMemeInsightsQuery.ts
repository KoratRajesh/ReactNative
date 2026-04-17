import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';

import { getAllInsightsV2 } from '@api';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useSignInStatus } from '../auth';

type APIResponse = Awaited<ReturnType<typeof getAllInsightsV2>>;
export type MemeInsightQueryData = {
  pageParams: unknown[];
  pages: APIResponse[];
};

const usePaginatedMemeInsightsQuery = ({
  insights_type,
  enabled = true,
  limit = 20,
  fromMatchmaker,
}: {
  insights_type: 'RELATABLE' | 'ALL' | 'NOT_REACTED';
  enabled?: boolean;
  limit?: number;
  fromMatchmaker?: boolean;
}) => {
  const { isSignedIn } = useSignInStatus();

  return useInfiniteQuery({
    queryKey: QueryKeyGenerator.MemeInsightsData(insights_type, fromMatchmaker),
    queryFn: async ({ pageParam }) => {
      const response = await getAllInsightsV2({
        cursor: pageParam ?? undefined,
        direction: 'next',
        insights_type,
        limit: limit,
        fromMatchmaker,
      });
      return response;
    },
    getNextPageParam: (lastPage) => {
      const type =
        insights_type === 'ALL'
          ? 'all'
          : insights_type === 'RELATABLE'
          ? 'relatable'
          : 'notReacted';
      const selected = lastPage.insights?.[type] ?? [];
      if (selected.length === limit) {
        const nextCursor =
          selected[selected.length - 1]?.createdAt ?? undefined;
        return nextCursor;
      }
      return undefined;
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
        error: new Error(
          `Failed to fetch chat room messages for ${insights_type}`
        ),
      });
    },
  });
};

export default usePaginatedMemeInsightsQuery;
