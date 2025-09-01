// import {
//   Logger,
//   QueryKeyGenerator,
//   retryCondition,
//   retryDelayCondition,
// } from '@utils';
// import { UseQueryOptions, useQuery } from '@tanstack/react-query';
// import { useAuth, useSignInStatus } from '../auth';

// import { fetchOfferProducts } from '@api';

// type APIResponse = Awaited<ReturnType<typeof fetchOfferProducts>>;
// type QueryData = {
//   data: APIResponse['data'];
//   cardMeta: APIResponse['cardMeta'];
//   hasOffers: APIResponse['hasOffers'];
// };
// interface Options<TData>
//   extends Omit<
//     UseQueryOptions<QueryData, unknown, TData, string[]>,
//     'queryKey' | 'queryFn' | 'cacheTime' | 'select'
//   > {
//   select?: (data: QueryData) => TData;
// }

// const useFetchProductsQuery = <T = QueryData>({
//   onError,
//   ...options
// }: Options<T> = {}) => {
//   const { isSignedIn } = useSignInStatus();
//   const authToken = useAuth((auth) => auth.token);

//   const fetchProductQuery = useQuery({
//     queryKey: QueryKeyGenerator.AllDiscountedProducts(),
//     queryFn: async () => {
//       if (!authToken) {
//         throw new Error('User not authenticated!');
//       }

//       const data = await fetchOfferProducts({
//         authToken,
//       });
//       return data;
//     },
//     enabled: isSignedIn,
//     refetchOnReconnect: false,
//     refetchOnWindowFocus: false,
//     retry: (count: number, error: Error) => {
//       return retryCondition(count, error);
//     },
//     retryDelay: (failureCount: number, error: Error) => {
//       return retryDelayCondition(failureCount, error);
//     },
//     staleTime: Infinity,
//     cacheTime: Infinity,
//     onError: (error) => {
//       if (onError) {
//         onError(error);
//       }

//       Logger.error({ error: error as Error });
//     },
//     ...options,
//   });

//   return fetchProductQuery;
// };

// export default useFetchProductsQuery;
