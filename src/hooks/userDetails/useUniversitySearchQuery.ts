import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getUniversityList } from '@api';

type ApiReturnType = ReturnType<typeof getUniversityList>;
type UniversityList = Awaited<ApiReturnType>['universityList'];

type BaseOptions = Omit<
  UseQueryOptions<UniversityList, unknown, UniversityList, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

interface Options extends BaseOptions {
  searchTerm: string;
}

const useUniversitySearchQuery = ({
  searchTerm,
  onError,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const universitySearchQuery = useQuery({
    queryKey: QueryKeyGenerator.UniversitySearch(searchTerm),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const { universityList } = await getUniversityList({
        authToken,
        searchTerm,
        abortSignal: signal,
      });

      return universityList;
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
        error: new Error('Failed to fetch university list'),
      });
    },
    ...options,
  });

  return universitySearchQuery;
};

export default useUniversitySearchQuery;
