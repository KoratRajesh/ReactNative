import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';

import { getAppScreenFlow } from '@api/v2/users/app-screen';

type ApiReturnType = ReturnType<typeof getAppScreenFlow>;
type ScreenFlowMap = Awaited<ApiReturnType>;

type BaseOptions = Omit<
  UseQueryOptions<ScreenFlowMap, unknown, ScreenFlowMap, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useScreenFlowMapQuery = ({ onError, ...options }: BaseOptions) => {
  const screenFlowMapQuery = useQuery({
    queryKey: QueryKeyGenerator.ScreenFlowMap(),
    queryFn: async () => {
      const response = await getAppScreenFlow();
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
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to get screen flow map'),
      });
    },
    ...options,
  });

  return screenFlowMapQuery;
};

export default useScreenFlowMapQuery;
export { ScreenFlowMap };
