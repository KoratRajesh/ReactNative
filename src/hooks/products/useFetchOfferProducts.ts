import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { fetchOfferProducts } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type APIResponse = Awaited<ReturnType<typeof fetchOfferProducts>>;
type QueryData = {
  data: APIResponse['data'];
  complimentsCardMeta: APIResponse['complimentsCardMeta'];
  supervibesCardMeta: APIResponse['supervibesCardMeta'];
  hasOffers: APIResponse['hasOffers'];
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useFetchProductsQuery = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const fetchProductQuery = useQuery({
    queryKey: QueryKeyGenerator.AllDiscountedProducts(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const { data, complimentsCardMeta, supervibesCardMeta, hasOffers } =
        await fetchOfferProducts({
          authToken,
        });
      return { data, complimentsCardMeta, supervibesCardMeta, hasOffers };
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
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

export default useFetchProductsQuery;
