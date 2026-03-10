import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getOracleCuratedForYou } from '@api';
import { useCallback } from 'react';
import { useQueryClient } from '@providers';

type APIResponse = Awaited<ReturnType<typeof getOracleCuratedForYou>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useOracleCuratedForYou = <T = QueryData>({
  onError,
  onSuccess,
  enabled = true,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const fetchSessionQuery = useQuery({
    queryKey: QueryKeyGenerator.OracleCuratedForYou(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await getOracleCuratedForYou();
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
    notifyOnChangeProps: 'all',
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({ error: error as Error });
    },
    onSuccess: (data) => {
      // const searchResults = data as unknown as QueryData;
      // if (
      //   searchResults &&
      //   !Array.isArray(searchResults) &&
      //   searchResults.searchSuggestions?.length
      // ) {
      //   queryClient.setQueryData(
      //     QueryKeyGenerator.PendingMatchSearchSuggestions(),
      //     {
      //       searchSuggestions: searchResults.searchSuggestions,
      //     }
      //   );
      // }
      if (onSuccess) {
        onSuccess(data);
      }
    },
    ...options,
  });

  const setProfileRevealedInCache = useCallback(
    (userId: number) => {
      queryClient.setQueryData<QueryData>(
        QueryKeyGenerator.OracleCuratedForYou(),
        (oldData) => {
          if (!oldData || !oldData.categories) return oldData;

          return {
            ...oldData,
            categories: oldData.categories.map((category) => ({
              ...category,
              profiles: category.profiles.map((profile) =>
                profile.userId === userId
                  ? { ...profile, revealed: true }
                  : profile
              ),
            })),
          };
        }
      );
    },
    [queryClient]
  );

  const removeProfileFromCache = useCallback(
    (userId: number) => {
      queryClient.setQueryData<QueryData>(
        QueryKeyGenerator.OracleCuratedForYou(),
        (oldData) => {
          if (!oldData || !oldData.categories) return oldData;

          return {
            ...oldData,
            categories: oldData.categories
              .map((category) => ({
                ...category,
                profiles: category.profiles.filter(
                  (profile) => profile.userId !== userId
                ),
              }))
              .filter((category) => category.profiles.length > 0),
          };
        }
      );
    },
    [queryClient]
  );

  return {
    ...fetchSessionQuery,
    removeProfileFromCache,
    setProfileRevealedInCache,
  };
};
export type OracleCuratedForYouQueryData = Awaited<
  ReturnType<typeof getOracleCuratedForYou>
>;
export default useOracleCuratedForYou;
