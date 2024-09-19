import {
  NetworkErrorHandler,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import { getNetworkErrorMapping } from '@api';

type ApiReturnType = ReturnType<typeof getNetworkErrorMapping>;
type Suggestions = ApiReturnType;

type BaseOptions = Omit<
  UseQueryOptions<Suggestions, Error, Suggestions, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useGetErrorCodeData = ({ ...options }: BaseOptions) => {
  const testErrorQuery = useQuery({
    queryKey: QueryKeyGenerator.ErrorCodeActions(),
    queryFn: async () => {
      const response = await getNetworkErrorMapping();
      for (const key of Object.keys(response)) {
        NetworkErrorHandler.ErrorCodeMapping[key] = response[key];
      }
      console.log('error map', NetworkErrorHandler.ErrorCodeMapping);
      return response;
    },
    enabled: true,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },

    ...options,
  });

  return testErrorQuery;
};

export default useGetErrorCodeData;
