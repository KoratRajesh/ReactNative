import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';
import * as Application from 'expo-application';
import { getForceUpdateVersion } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { useAuth } from '@hooks';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type QueryResult = {
  show: boolean;
  header: string;
  moreText: string;
};

type BaseOptions = Omit<
  UseQueryOptions<QueryResult, unknown, QueryResult, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useForceUpdateQuery = ({ onError, ...options }: BaseOptions = {}) => {
  const token = useAuth((auth) => auth.token);
  const forceUpdateQuery = useQuery({
    queryKey: QueryKeyGenerator.ForceUpdate(),
    queryFn: async ({ signal }) => {
      if (!token) return;
      const data = await getForceUpdateVersion({
        authToken: token ?? '',
        abortSignal: signal,
      });

      const appVersionString = Application.nativeApplicationVersion ?? '1.0.0';
      if (
        data.version.localeCompare(appVersionString, undefined, {
          numeric: true,
        }) === 1
      ) {
        return { show: true, header: data.header, moreText: data.more_text };
      } else {
        return { show: false, header: data.header, moreText: data.more_text };
      }
    },
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch country code', { cause: error }),
      });
    },
    cacheTime: Infinity,
    staleTime: Infinity,
    ...options,
  });

  return forceUpdateQuery;
};

export default useForceUpdateQuery;
