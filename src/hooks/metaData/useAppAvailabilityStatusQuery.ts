import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getAppAvailabilityStatus } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch app availability status', {
          cause: error,
        }),
      });
    },
    ...options,
  });

  return appAvailabilityStatusQuery;
};

export default useAppAvailabilityStatusQuery;
