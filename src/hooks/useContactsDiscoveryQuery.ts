import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from './auth';

import { getTopSuggestions } from '@api';

type ApiReturnType = ReturnType<typeof getTopSuggestions>;
type Suggestions = Awaited<ApiReturnType>['data'];

type BaseOptions = Omit<
  UseQueryOptions<Suggestions, unknown, Suggestions, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useContactsDiscoveryQuery = ({ onError, ...options }: BaseOptions) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const contactsQuery = useQuery({
    queryKey: QueryKeyGenerator.ContactSuggestions(),
    queryFn: async () => {
      const response = await getTopSuggestions({
        authToken,
      });
      return response.data;
    },
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to get contact suggestions'),
      });
    },
    ...options,
  });

  return contactsQuery;
};

export default useContactsDiscoveryQuery;
export { Suggestions };
