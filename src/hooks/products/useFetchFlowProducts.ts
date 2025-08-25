import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { fetchFlowProducts } from '@api';

//FLOW TYPE
export enum ProductFlow {
  PurchaseFlow = 'purchase_flow',
  RoastAiGift = 'roast_ai_gift',
  RantAiGift = 'rant_ai_gift',
  SexualWellnessAiGift = 'sexual_wellness_ai_gift',
  ExhaustionFlowSupervibe = 'exhaustion_supervibe',
  ExhaustionFlowCompliment = 'exhaustion_compliment',
  PurchaseDropOffFlow = 'purchase_drop_off_flow',
}

type APIResponse = Awaited<ReturnType<typeof fetchFlowProducts>>;
type QueryData = {
  data: APIResponse['data'];
  //   freePremiumData: APIResponse['data'];
  //   cardMeta: APIResponse['cardMeta'];
};

export type FlowProducts = Awaited<
  ReturnType<typeof fetchFlowProducts>
>['data'];

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  flowName: ProductFlow;
}

const useFetchFlowProducts = <T = QueryData>(
  { flowName, onError, ...options }: Options<T> = {
    flowName: ProductFlow.PurchaseFlow,
  }
) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const fetchProductQuery = useQuery({
    queryKey: QueryKeyGenerator.FlowProducts(flowName),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await fetchFlowProducts({
        flowName,
      });
      return data;
    },
    enabled: isSignedIn,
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
