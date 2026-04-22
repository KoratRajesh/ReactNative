// import {
//   Logger,
//   QueryKeyGenerator,
//   retryCondition,
//   retryDelayCondition,
// } from '@utils';
// import { UseQueryOptions, useQuery } from '@tanstack/react-query';
// import { useAuth, useSignInStatus } from './auth';
// import { getBehaviourScore } from '@api';
// import { BehaviorScoreData } from '@api/v2/users/behaviourScore/types';

// // Use the proper types from your API types file
// interface BehaviourScoreData extends BehaviorScoreData {}

// interface Options<TData>
//   extends Omit<
//     UseQueryOptions<BehaviourScoreData, unknown, TData, string[]>,
//     'queryKey' | 'queryFn'
//   > {
//   select?: (data: BehaviourScoreData) => TData;
// }

// const useBehaviourScore = <T = BehaviourScoreData>({
//   onError,
//   ...options
// }: Options<T> = {}) => {
//   const { isSignedIn } = useSignInStatus();
//   const authToken = useAuth((auth) => auth.token);

//   const behaviourScoreQuery = useQuery({
//     queryKey: QueryKeyGenerator.BehaviourScore(),
//     queryFn: async () => {
//       if (!authToken) {
//         throw new Error('User not authenticated!');
//       }

//       const data = await getBehaviourScore();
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

//       Logger.error({
//         error: new Error('Failed to fetch behaviour score data'),
//       });
//     },
//     ...options,
//   });

//   return behaviourScoreQuery;
// };

// export default useBehaviourScore;
