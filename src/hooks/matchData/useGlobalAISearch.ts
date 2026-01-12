import { useViewProfileMutation } from '@hooks';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { useAuth, useSignInStatus } from '../auth';

import { getAIGlobalSearchResults } from '@api';

type APIResponse = Awaited<ReturnType<typeof getAIGlobalSearchResults>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  query: string;
}

const useGlobalAISearch = <T = QueryData>({
  query,
  onError,
  onSuccess,
  enabled = false,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const { mutate: viewProfile } = useViewProfileMutation({});
  const fetchSessionQuery = useQuery({
    queryKey: QueryKeyGenerator.AIGlobalSearchResults(query),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (!query) {
        return [];
      }

      const data = await getAIGlobalSearchResults({
        searchTerm: query,
      });
      if (data?.profiles?.length > 0) {
        const actualNewIds = data.profiles.map((item) => item?.userId || -1);
        viewProfile({
          payload: {
            other_user_ids: actualNewIds,
            flow_name: 'GLOBAL_AI_SEARCH_MINI_VIEW',
          },
        });
      }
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
export type AIGlobalSearchResultsQueryData = Awaited<
  ReturnType<typeof getAIGlobalSearchResults>
>;
export default useGlobalAISearch;
