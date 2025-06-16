import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '@hooks';

import { getHandleNameSuggestions } from '@api';

type ApiReturnType = ReturnType<typeof getHandleNameSuggestions>;
export type HandleNameSuggestions = Awaited<ApiReturnType>;

type BaseOptions = Omit<
  UseQueryOptions<
    HandleNameSuggestions,
    unknown,
    HandleNameSuggestions,
    string[]
  >,
  'queryKey' | 'queryFn' | 'select'
>;

const useHandleNameSuggestionsQuery = ({ ...options }: BaseOptions) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const communitiesQuery = useQuery({
    queryKey: QueryKeyGenerator.HandleNameSuggestions(),
    queryFn: async () => {
      if (!authToken) throw Error('not authorized');
      const response = await getHandleNameSuggestions({
        authToken,
      });
      return response;
    },
    enabled: isSignedIn,
    staleTime: 5 * 1000 * 60,
    cacheTime: 5 * 1000 * 60,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: () => {
      Logger.error({
        error: new Error('Failed to fetch communities'),
      });
    },
    ...options,
  });

  return communitiesQuery;
};

export default useHandleNameSuggestionsQuery;
