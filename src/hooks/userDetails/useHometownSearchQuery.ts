import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { searchHometown } from '@api';

type ApiReturnType = Awaited<ReturnType<typeof searchHometown>>;

type BaseOptions = Omit<
  UseQueryOptions<ApiReturnType, unknown, ApiReturnType, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

interface Options extends BaseOptions {
  searchTerm: string;
}

const useHometownSearchQuery = ({
  searchTerm,
  onError,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const hometownSearchQuery = useQuery({
    queryKey: QueryKeyGenerator.HometownSearch(searchTerm),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const hometowns = await searchHometown({
        authToken,
        limit: 30,
        query: searchTerm.trim(),
      });

      return hometowns;
    },
    enabled: isSignedIn && searchTerm.length > 0,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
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
        error: new Error('Failed to fetch hometown list'),
      });
    },
    ...options,
  });

  return hometownSearchQuery;
};

export default useHometownSearchQuery;
