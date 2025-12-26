import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';
import { useSchmoozedYouDataHandler, useViewProfileMutation } from '@hooks';

import { getAISearchResults } from '@api';

type APIResponse = Awaited<ReturnType<typeof getAISearchResults>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  query: string;
}

const useSchmoozedYouAISearch = <T = QueryData>({
  query,
  onError,
  onSuccess,
  enabled = false,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const { mutate: viewProfile } = useViewProfileMutation({});
  const { getDataForUserIds } = useSchmoozedYouDataHandler();
  const fetchSessionQuery = useQuery({
    queryKey: QueryKeyGenerator.AISearchResults(query),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (!query) {
        return [];
      }

      const data = await getAISearchResults({
        searchTerm: query,
      });
      if (data?.sy_matches?.length > 0) {
        const actualNewIds = data.sy_matches.map(
          (item) => item?.otherUserProfile?.userId || -1
        );
        viewProfile({
          payload: {
            other_user_ids: actualNewIds,
            flow_name: 'AI_SEARCH_MINI_VIEW',
          },
        });
      }
      await getDataForUserIds(
        data.sy_matches.map((item) => item.otherUserProfile.userId)
      );
      return data;
    },
    enabled: enabled && isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    staleTime: Infinity,
    cacheTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({ error: error as Error });
    },
    onSuccess: (data) => {
      if (onSuccess) {
        onSuccess(data);
      }
    },
    ...options,
  });

  return fetchSessionQuery;
};
export type AISearchResultsQueryData = Awaited<
  ReturnType<typeof getAISearchResults>
>;
export default useSchmoozedYouAISearch;
