import {
  InfiniteData,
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
import { useCallback, useMemo } from 'react';
import { RevealPendingMatchesPaginatedQueryData } from './useRevealPendingMatchesPaginated';

type APIResponse = Awaited<ReturnType<typeof getAIGlobalSearchResults>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  query: string;
  isSuggestedQuery?: boolean;
}

const useGlobalAISearch = <T = QueryData>({
  query,
  isSuggestedQuery,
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
        return [] as unknown as QueryData;
      }

      const data = await getAIGlobalSearchResults({
        searchTerm: query,
        isSuggestedQuery,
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
      const searchResults = data as unknown as QueryData;
      if (
        searchResults &&
        !Array.isArray(searchResults) &&
        searchResults.searchSuggestions?.length
      ) {
        queryClient.setQueryData(
          QueryKeyGenerator.PendingMatchSearchSuggestions(),
          {
            searchSuggestions: searchResults.searchSuggestions,
          }
        );
      }
      if (onSuccess) {
        onSuccess(data);
      }
    },
    ...options,
  });

  const allProfilesReacted = useMemo(() => {
    const data = fetchSessionQuery.data as QueryData | undefined;

    // If no data or data is empty array (no query case), return false
    if (!data || Array.isArray(data)) {
      return false;
    }

    // Check if we have a valid response structure with empty profiles
    // BUT exclude the case where BE returned no results initially
    // When BE returns no results, bottomSheetMeta.type will be 'NO_RESULTS_FOUND'
    // When user reacts to all, profiles will be empty but bottomSheetMeta won't be 'NO_RESULTS_FOUND'
    return (
      fetchSessionQuery.isSuccess &&
      'queryId' in data &&
      data.profiles !== undefined &&
      data.profiles.length === 0 &&
      data.bottomSheetMeta?.type !== 'NO_RESULTS_FOUND' &&
      data.bottomSheetMeta?.type !== 'INVALID_SEARCH'
    );
  }, [fetchSessionQuery.data, fetchSessionQuery.isSuccess]);

  const removeProfileFromCache = useCallback(
    (userId: number) => {
      const query = QueryKeyGenerator.AIGlobalSearchResults('');
      query.pop();
      queryClient.setQueriesData<AIGlobalSearchResultsQueryData>(
        {
          queryKey: query,
          exact: false,
        },
        (oldData) => {
          if (!oldData || !oldData.profiles) return oldData;

          return {
            ...oldData,
            profiles: oldData.profiles.map((profile) => {
              if (profile.userId === userId) {
                return {
                  ...profile,
                  revealed: true,
                };
              }
              return profile;
            }),
          };
        }
      );
    },
    [queryClient]
  );

  const removeReactedProfileFromCache = useCallback(
    (userId: number) => {
      const query = QueryKeyGenerator.AIGlobalSearchResults('');
      query.pop();
      queryClient.setQueriesData<AIGlobalSearchResultsQueryData>(
        {
          queryKey: query,
          exact: false,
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
      console.log('>>here', userId);
      queryClient.setQueryData<
        InfiniteData<RevealPendingMatchesPaginatedQueryData>
      >(QueryKeyGenerator.AIGlobalRevealPendingMatches(), (oldData) => {
        if (!oldData) return oldData;

        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            pendingMatches: page.pendingMatches.filter(
              (match) => match.otherUserProfile.userId !== userId
            ),
          })),
        };
      });
    },
    [queryClient]
  );

  return {
    ...fetchSessionQuery,
    removeProfileFromCache,
    removeReactedProfileFromCache,
    allProfilesReacted,
  };
};
export type AIGlobalSearchResultsQueryData = Awaited<
  ReturnType<typeof getAIGlobalSearchResults>
>;
export default useGlobalAISearch;
