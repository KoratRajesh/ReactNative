import { ProductDetails } from '@api/v1/products/types';
import { useQueryClient } from '@providers';
import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { Logger, QueryKeyGenerator } from '@utils';
import Constants from 'expo-constants';
import { useMemo } from 'react';
import { useSignInStatus } from './auth';
import { usePaginatedShortcutMatchQuery } from './matchData';
import { useFetchSingleFlowProducts } from './products';
import { ProductFlow } from './products/useFetchAllFlowsProducts';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount ?? 0;

export type ShortcutConfigInfo = {
  shortcutMatchAvailabilityState?: number;
  shortcutMatchAvailableCount?: number;
};

export const getEligiblePlans = (
  count: number,
  products: ProductDetails[]
): ProductDetails[] => {
  return products.filter((plan) => {
    const shortcutItem = plan.items?.find(
      (item) => item.name === 'SHORTCUT_PROFILE'
    );
    if (!shortcutItem) return false;
    return count >= shortcutItem.itemLimit;
  });
};

type Options<TData> = Omit<
  UseQueryOptions<ShortcutConfigInfo | null, unknown, TData, string[]>,
  'queryKey' | 'queryFn' | 'cacheTime'
>;

const useShortcutConfigInfo = <
  T extends ShortcutConfigInfo = ShortcutConfigInfo
>(
  options?: Options<T>
) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();
  const { data: products } = useFetchSingleFlowProducts({
    flowName: ProductFlow.PurchaseFlow,
  });

  const { data: profilesList } = usePaginatedShortcutMatchQuery();
  const { lastPage } = useMemo(() => {
    const pages = profilesList?.pages ?? [];
    return { lastPage: pages.length ? pages.at(-1) : undefined };
  }, [profilesList?.pages]);
  const isShortcutMinPostsInteracted = useMemo(() => {
    return lastPage?.isShortcutMinPostsInteracted ?? false;
  }, [lastPage?.isShortcutMinPostsInteracted]);

  const shortcutConfigQuery = useQuery({
    queryKey: QueryKeyGenerator.ShortcutConfigInfo(),
    queryFn: async ({ queryKey }) =>
      queryClient.getQueryData<ShortcutConfigInfo>(queryKey) ?? null,
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    onError: () =>
      Logger.error({
        error: new Error('Failed to fetch shortcut config info'),
      }),
    ...options,
  });

  const shortcutScreen = products?.data.flowDetails[
    ProductFlow.PurchaseFlow
  ]?.find((item) => item.screenName === 'PURCHASE_FLOW__SHORTCUT');

  const { shortcutMatchAvailabilityState, shortcutMatchAvailableCount } =
    shortcutConfigQuery.data ?? {};

  return useMemo(
    () => ({
      ...shortcutConfigQuery,
      isShortcutMatchAvailable: shortcutMatchAvailabilityState === 2,
      eligiblePlans: getEligiblePlans(
        shortcutMatchAvailableCount ?? 0,
        shortcutScreen?.productDetails ?? []
      ),
      isShortcutMinPostsInteracted,
    }),
    [
      shortcutConfigQuery,
      shortcutMatchAvailabilityState,
      shortcutMatchAvailableCount,
      shortcutScreen?.productDetails,
      isShortcutMinPostsInteracted,
    ]
  );
};

export default useShortcutConfigInfo;
