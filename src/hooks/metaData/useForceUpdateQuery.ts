import * as Application from 'expo-application';

import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import { getForceUpdateVersion } from '@api';
import { useAuth } from '../auth';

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
    queryFn: async () => {
      if (!token) return;
      const data = await getForceUpdateVersion({
        authToken: token ?? '',
      });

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
        error: new Error('Failed to fetch country code'),
      });
    },
    cacheTime: Infinity,
    staleTime: Infinity,
    ...options,
  });

  return forceUpdateQuery;
};

export default useForceUpdateQuery;
