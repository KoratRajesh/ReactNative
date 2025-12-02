import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';
import { getPurchaseDropOffTrigger } from '@api';

type APIResponse = Awaited<ReturnType<typeof getPurchaseDropOffTrigger>>;
export type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  isEnabled: boolean;
  product_name:
    | 'shortcut_profile'
    | 'superlike'
    | 'compliment'
    | 'two_x_memes'
    | 'poke';
}

const usePurchaseDropOffTriggerMutation = <T = QueryData>({
  isEnabled,
  product_name,
  onError,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const query = useQuery({
    queryKey: QueryKeyGenerator.DropoffOffersTrigger(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return await getPurchaseDropOffTrigger({
        authToken,
        product_name,
      });
    },
    enabled: isSignedIn && isEnabled,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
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
    ...options,
  });

  return query;
};

export default usePurchaseDropOffTriggerMutation;
export type { QueryData as OfferLimitsData };
