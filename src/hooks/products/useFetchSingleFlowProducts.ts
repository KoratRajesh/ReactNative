import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import {
  UseQueryOptions,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';
import { fetchFlowProducts } from '@api';
import { ProductFlow } from './useFetchAllFlowsProducts';

type APIResponse = Awaited<ReturnType<typeof fetchFlowProducts>>;
type QueryData = {
  data: APIResponse['data'];
};

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  flowName: ProductFlow;
}

const useFetchSingleFlowProducts = <T = QueryData>(
  { flowName, onError, ...options }: Options<T> = {
    flowName: ProductFlow.PurchaseFlow,
  }
) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const fetchProductQuery = useQuery({
    queryKey: QueryKeyGenerator.FlowProducts(flowName),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      // ✅ Check if AllFlowProducts already cached
      const allFlows = queryClient.getQueryData<QueryData>(
        QueryKeyGenerator.AllFlowProducts()
      );

      const cachedFlow = allFlows?.data?.flowDetails?.[flowName];
      if (cachedFlow) {
        console.log('=======> cached data ===>');
        return {
          success: true,
          data: {
            isIosSubscriptionOffersEnabled:
              allFlows?.data?.isIosSubscriptionOffersEnabled ?? false,
            flowDetails: {
              [flowName]: cachedFlow ?? [],
            },
            profileLandingConfig: allFlows?.data?.profileLandingConfig,
          },
        } as QueryData;
      }

      // ✅ Otherwise fetch only this single flow and cache it
      console.log('=======> call single flow call ===>');
      const data = await fetchFlowProducts({
        flowNames: [flowName],
      });

      return data;
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => retryCondition(count, error),
    retryDelay: (failureCount: number, error: Error) =>
      retryDelayCondition(failureCount, error),
    staleTime: Infinity,
    cacheTime: Infinity,
    onError: (error) => {
      onError?.(error);
      Logger.error({ error: error as Error });
    },
    ...options,
  });

  return fetchProductQuery;
};

export default useFetchSingleFlowProducts;
