import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getAppAvailabilityStatus } from '@api';

type ApiReturnType = Awaited<ReturnType<typeof getAppAvailabilityStatus>>;

type BaseOptions = Omit<
  UseQueryOptions<ApiReturnType, unknown, ApiReturnType, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useAppAvailabilityStatusQuery = ({
  onError,
  ...options
}: BaseOptions) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const appAvailabilityStatusQuery = useQuery({
    queryKey: QueryKeyGenerator.AppAvailabilityStatus(),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await getAppAvailabilityStatus({
        authToken,
        abortSignal: signal,
      });

      return data;
    },
    enabled: isSignedIn,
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
        error: new Error('Failed to fetch app availability status'),
      });
    },
    ...options,
  });

  return appAvailabilityStatusQuery;
};

export default useAppAvailabilityStatusQuery;
