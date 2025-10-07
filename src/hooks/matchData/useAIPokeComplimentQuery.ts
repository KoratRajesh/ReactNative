import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getComplimentForMatchV2 } from '@api/v1';

type APIResponse = Awaited<ReturnType<typeof getComplimentForMatchV2>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useAIPokeComplimentQuery = <T = QueryData>(
  {
    otherUserId,
    enabled,
    onError,
    ...options
  }: Options<T> & { otherUserId: number; enabled: boolean } = {
    otherUserId: 0,
    enabled: false,
  }
) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const pokeAIComplimentQuery = useQuery({
    queryKey: QueryKeyGenerator.PokeAICompliment(otherUserId),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (otherUserId === 0) {
        return { compliments: [] };
      }
      const { compliments } = await getComplimentForMatchV2({
        otherUserId,
      });
      return { compliments };
    },
    enabled: isSignedIn && enabled,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    staleTime: Infinity,
    cacheTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({ error: error as Error });
    },
    onSuccess: () => {},
    ...options,
  });

  return pokeAIComplimentQuery;
};

export default useAIPokeComplimentQuery;
