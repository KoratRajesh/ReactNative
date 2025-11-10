import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth } from '../auth';

import { fetchFlowProducts } from '@api';
import { useQueryClient } from '@providers';
import { ProductFlow } from './useFetchAllFlowsProducts';

type APIResponse = Awaited<ReturnType<typeof fetchFlowProducts>>;
type QueryData = {
  data: APIResponse['data'];
};

export type FlowProducts = Awaited<
  ReturnType<typeof fetchFlowProducts>
>['data'];

export type OffersFlowType = 'weekend' | 'welcome' | 'renewal' | 'singlesDay';

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  flowNames: ProductFlow[];
  flow: OffersFlowType;
}

const useFetchFlowProducts = <T = QueryData>(
  { flowNames, flow, onError, ...options }: Options<T> = {
    flowNames: [ProductFlow.PurchaseFlow],
    flow: 'weekend',
  }
) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const fetchProductQuery = useQuery({
    queryKey: QueryKeyGenerator.OffersItems(flow),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await fetchFlowProducts({ flowNames });

      Object.entries(data.data.flowDetails).forEach(([flowName, details]) => {
        queryClient.setQueryData<QueryData>(
          QueryKeyGenerator.FlowProducts(flowName as ProductFlow),
          {
            data: {
              ...data.data,
              flowDetails: { [flowName]: details },
            },
          }
        );
      });
      queryClient.setQueryData<QueryData>(
        QueryKeyGenerator.AllFlowProducts(),
        (oldData) => {
          if (!oldData) return data;
          return {
            ...oldData,
            data: {
              ...oldData.data,
              flowDetails: {
                ...oldData.data.flowDetails,
                ...data.data.flowDetails,
              },
              isIosSubscriptionOffersEnabled:
                data.data.isIosSubscriptionOffersEnabled ??
                oldData.data.isIosSubscriptionOffersEnabled,
              profileLandingConfig:
                data.data.profileLandingConfig ??
                oldData.data.profileLandingConfig,
            },
          };
        }
      );
      return data;
    },
    enabled: false,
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
    ...options,
  });

  return fetchProductQuery;
};

export default useFetchFlowProducts;
