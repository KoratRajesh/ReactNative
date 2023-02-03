import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getUniversityList } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch university list', { cause: error }),
      });
    },
    ...options,
  });

  return universitySearchQuery;
};

export default useUniversitySearchQuery;
