import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { getTopSuggestions } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { useAuth, useSignInStatus } from './auth';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to get contact suggestions', { cause: error }),
      });
    },
    ...options,
  });

  return contactsQuery;
};

export default useContactsDiscoveryQuery;
export { Suggestions };
