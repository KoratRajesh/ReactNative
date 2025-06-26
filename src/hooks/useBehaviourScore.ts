import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from './auth';
import { getBehaviourScore } from '@api';

interface BehaviourScoreData {
  // Add the expected behavior score response type here
  // This should match what your API returns
  score?: number;
  // Add other fields as needed based on your API response
}

interface Options<TData>
  extends Omit<
    UseQueryOptions<BehaviourScoreData, unknown, TData, string[]>,
    'queryKey' | 'queryFn'
  > {
  select?: (data: BehaviourScoreData) => TData;
}

const useBehaviourScore = <T = BehaviourScoreData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const behaviourScoreQuery = useQuery({
    queryKey: QueryKeyGenerator.BehaviourScore(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await getBehaviourScore();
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
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch behaviour score data'),
      });
    },
    ...options,
  });

  return behaviourScoreQuery;
};

export default useBehaviourScore;
