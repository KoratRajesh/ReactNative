import { useQueryClient } from '@providers';
import { useSignInStatus } from './auth';
import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { Logger, QueryKeyGenerator } from '@utils';
import Constants from 'expo-constants';
// import { useFetchSingleFlowProducts } from './products';
// import { ProductFlow } from './products/useFetchAllFlowsProducts';
import { ProductDetails } from '@api/v1/products/types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type QueryData = {
  shortcutMatchAvailabilityState?: number;
  shortcutMatchAvailableCount?: number;
};

export const getEligiblePlans = (
  count: number | undefined,
  products: ProductDetails[]
): ProductDetails[] => {
  if (!count) return [];
  return products.filter((plan) => {
    // assuming plan has a numeric "threshold" or "matchLimit"
    // for example: plan.matchLimit = 10, 20, etc.
    return count >= plan.validityCount;
  });
};

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useShortcutConfigInfo = <T = QueryData>(options?: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();
  // const { data: products } = useFetchSingleFlowProducts({
  //   flowName: ProductFlow.PurchaseFlow,
  // });

  const shortcutConfigQuery = useQuery({
    queryKey: QueryKeyGenerator.ShortcutConfigIfno(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);

      if (previousData) {
        return previousData;
      } else {
        return null;
      }
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    onError: () => {
      Logger.error({
        error: new Error('Failed to fetch shortcut config info'),
      });
    },
    ...options,
  });

  const eligiblePlans = [];
  // getEligiblePlans(
  //   shortcutConfigQuery?.,
  //   // products?.data.flowDetails.
  // );

  return {
    ...shortcutConfigQuery,
    eligiblePlans,
  };
};

export default useShortcutConfigInfo;
export type { QueryData as ShortcutConfigInfo };
