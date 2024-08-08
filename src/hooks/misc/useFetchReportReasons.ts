import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { getReportReasons } from '@api';

import { Logger, QueryKeyGenerator } from '@utils';
import { useAuth, useSignInStatus } from '../auth';

type APIResponse = Awaited<ReturnType<typeof getReportReasons>>;
type QueryData = APIResponse;

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useFetchReportReasons = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();
  if (!authToken) {
    throw new Error('User not authenticated');
  }
  const initQuery = useQuery({
    queryKey: QueryKeyGenerator.ReportReasonsData(),
    queryFn: async () => {
      const data = await getReportReasons({ authToken });
      return data;
    },
    cacheTime: Infinity,
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    staleTime: Infinity,
    onError: (error: Error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch self init data'),
      });
    },
    ...options,
  });

  return initQuery;
};

export default useFetchReportReasons;
