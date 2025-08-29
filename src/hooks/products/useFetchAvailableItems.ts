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
import { useFetchSingleFlowProducts } from '.';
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
  const { data: products } = useFetchSingleFlowProducts({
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
      const flowDetails =
        products?.data?.flowDetails?.[ProductFlow.PurchaseFlow] ?? [];
      return flowDetails.some(
        (item) => item?.productDetails?.some((plan) => plan?.isOffer) ?? false
      );
    }, [products]);

  return {
    ...fetchAvailableItemsQuery,
    checkForSubscriptionOfferEligibility,
  };
};

export default useFetchAvailableItems;
