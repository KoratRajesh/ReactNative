import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth } from '../auth';

import { getOPStatus } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type ApiReturnType = ReturnType<typeof getOPStatus>;
type OPStatus = Awaited<ApiReturnType>;

type BaseOptions = Omit<
  UseQueryOptions<OPStatus, unknown, OPStatus, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useOpStatusQuery = ({ onError, ...options }: BaseOptions) => {
  const authToken = useAuth((auth) => auth.token);
  //   const { isSignedIn } = useSignInStatus();

  const universitySearchQuery = useQuery({
    queryKey: QueryKeyGenerator.OPStatus(),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await getOPStatus({
        authToken,
        abortSignal: signal,
      });

      return data;
    },
    // enabled: isSignedIn && searchTerm.length > 0,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch OP Status', { cause: error }),
      });
    },
    ...options,
  });

  return universitySearchQuery;
};

export default useOpStatusQuery;
