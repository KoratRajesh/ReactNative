import { QueryKeyGenerator, retryCondition, retryDelayCondition } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from './auth';

import { getErrorCode } from '@api';

type Suggestions = { success: boolean };

type BaseOptions = Omit<
  UseQueryOptions<Suggestions, Error, Suggestions, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useTestErrorQuery = ({ ...options }: BaseOptions) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const testErrorQuery = useQuery({
    queryKey: QueryKeyGenerator.TestErrorCode(),
    queryFn: async () => {
      console.log('testing error code');
      if (!authToken) {
        throw Error('hello');
      }

      const response = await getErrorCode({ authToken: authToken! });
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

    ...options,
  });

  return testErrorQuery;
};

export default useTestErrorQuery;
