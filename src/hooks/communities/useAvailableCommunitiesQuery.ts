import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '@hooks';

import { getAvailableCommunities } from '@api';

type ApiReturnType = ReturnType<typeof getAvailableCommunities>;
export type AvailableCommunities = Awaited<ApiReturnType>;

type BaseOptions = Omit<
  UseQueryOptions<
    AvailableCommunities,
    unknown,
    AvailableCommunities,
    string[]
  >,
  'queryKey' | 'queryFn' | 'select'
>;

const useAvailableCommunitiesQuery = ({ ...options }: BaseOptions) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const communitiesQuery = useQuery({
    queryKey: QueryKeyGenerator.AvailableCommunities(),
    queryFn: async () => {
      if (!authToken) throw Error('not authorized');
      const response = await getAvailableCommunities({
        authToken,
      });
      return response;
    },
    enabled: isSignedIn,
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
    onError: () => {
      Logger.error({
        error: new Error('Failed to fetch communities'),
      });
    },
    ...options,
  });

  return communitiesQuery;
};

export default useAvailableCommunitiesQuery;
