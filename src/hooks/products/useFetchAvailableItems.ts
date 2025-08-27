import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
// fetchAvailableItems
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { fetchAvailableItems } from '@api';
import { useCallback } from 'react';
import { useFetchFlowProducts } from '.';
import { ProductFlow } from './useFetchAllFlowsProducts';

type APIResponse = Awaited<ReturnType<typeof fetchAvailableItems>>;
type OfferEligibilityFn = () => boolean;
export type QueryData = APIResponse['data'];
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useFetchAvailableItems = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  // const { data: products } = useFetchProducts({});
  const { data: products } = useFetchFlowProducts({
    flowName: ProductFlow.PurchaseFlow,
  });
  const authToken = useAuth((auth) => auth.token);
  const fetchAvailableItemsQuery = useQuery({
    queryKey: QueryKeyGenerator.AvailableItems(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const { data } = await fetchAvailableItems({
        authToken,
      });
      return data;
    },
    enabled: isSignedIn,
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

  const checkForSubscriptionOfferEligibility: OfferEligibilityFn =
    useCallback(() => {
      // const isEligible = products?.data.SUBSCRIPTION.some((item) =>
      //   item.baseplans.some((plan) => plan.offers.length > 0)
      // );
      const isEligible = products?.data[ProductFlow.PurchaseFlow].some((item) =>
        item.productDetails.some((plan) => plan.isOffer)
      );
      return Boolean(isEligible);
    }, [products]);

  return {
    ...fetchAvailableItemsQuery,
    checkForSubscriptionOfferEligibility,
  };
};

export default useFetchAvailableItems;
