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
  const allFlows = queryClient.getQueryData<QueryData>(
    QueryKeyGenerator.AllFlowProducts()
  );

  const fetchProductQuery = useQuery({
    queryKey: QueryKeyGenerator.FlowProducts(flowName),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await fetchFlowProducts({
        flowNames: [flowName],
      });

      return data;
    },
    enabled: isSignedIn && allFlows !== undefined,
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
    onSuccess: (newData) => {
      const typed = newData as QueryData;
      queryClient.setQueryData<QueryData>(
        QueryKeyGenerator.AllFlowProducts(),
        (oldData) => {
          if (!oldData) return typed;
          return {
            ...oldData,
            data: {
              ...oldData.data,
              flowDetails: {
                ...oldData.data.flowDetails,
                [flowName]:
                  typed.data?.flowDetails?.[flowName] ??
                  oldData.data.flowDetails?.[flowName] ??
                  [],
              },
              isIosSubscriptionOffersEnabled:
                typed.data.isIosSubscriptionOffersEnabled ??
                oldData.data.isIosSubscriptionOffersEnabled,
              profileLandingConfig:
                typed.data.profileLandingConfig ??
                oldData.data.profileLandingConfig,
            },
          };
        }
      );
    },
    ...options,
  });

  return fetchProductQuery;
};

export default useFetchSingleFlowProducts;
