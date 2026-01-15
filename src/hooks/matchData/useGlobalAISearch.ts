import {
  UseQueryOptions,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { useAuth, useSignInStatus } from '../auth';

import { getAIGlobalSearchResults } from '@api';
import { useCallback, useEffect, useState } from 'react';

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
  const queryClient = useQueryClient();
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
    staleTime: 0,
    cacheTime: 0,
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

  const [allProfilesReacted, setAllProfilesReacted] = useState(false);

  useEffect(() => {
    setAllProfilesReacted(false);
  }, [query]);

  const removeProfileFromCache = useCallback(
    (userId: number) => {
      queryClient.setQueriesData<AIGlobalSearchResultsQueryData>(
        {
          queryKey: ['ai', 'global', 'search', 'results'],
          exact: false, // Match by prefix
        },
        (oldData) => {
          if (!oldData || !oldData.profiles) return oldData;

          return {
            ...oldData,
            profiles: oldData.profiles.filter(
              (profile) => profile.userId !== userId
            ),
          };
        }
      );
      const currentData =
        queryClient.getQueryData<AIGlobalSearchResultsQueryData>(
          QueryKeyGenerator.AIGlobalSearchResults(query)
        );
      if (currentData?.profiles && currentData.profiles.length === 0) {
        setAllProfilesReacted(true);
      }
    },
    [queryClient, query]
  );

  return {
    ...fetchSessionQuery,
    removeProfileFromCache,
    allProfilesReacted,
  };
};
export type AIGlobalSearchResultsQueryData = Awaited<
  ReturnType<typeof getAIGlobalSearchResults>
>;
export default useGlobalAISearch;
