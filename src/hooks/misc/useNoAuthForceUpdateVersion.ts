import * as Application from 'expo-application';

import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import { getNoAuthForceUpdateVersion } from '@api';

type QueryResult = {
  show: boolean;
  header: string;
  moreText: string;
};

type BaseOptions = Omit<
  UseQueryOptions<QueryResult, unknown, QueryResult, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useNoAuthForceUpdateVersion = ({
  onError,
  ...options
}: BaseOptions = {}) => {
  const forceUpdateQuery = useQuery({
    queryKey: QueryKeyGenerator.NoAuthForceUpdate(),
    queryFn: async () => {
      const data = await getNoAuthForceUpdateVersion();

      const appVersionString = Application.nativeApplicationVersion ?? '1.0.0';
      if (
        data.version.localeCompare(appVersionString, undefined, {
          numeric: true,
        }) === 1
      ) {
        //WARNING: DO NOT CHANGE THIS TO FALSE EVEN IN DEV MODE. CREATE A NEW DEV BUILD WITH A HIGHER VERSION.
        return { show: true, header: data.header, moreText: data.more_text };
      } else {
        return { show: false, header: data.header, moreText: data.more_text };
      }
    },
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
        error: new Error('Failed to fetch force update version'),
      });
    },
    cacheTime: Infinity,
    staleTime: Infinity,
    ...options,
  });

  return forceUpdateQuery;
};

export default useNoAuthForceUpdateVersion;
