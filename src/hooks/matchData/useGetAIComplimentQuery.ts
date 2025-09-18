import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getComplimentForMatchV3, SectionType } from '@api/v1';

type APIResponse = Awaited<ReturnType<typeof getComplimentForMatchV3>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useGetAIComplimentQuery = <T = QueryData>(
  {
    otherUserId,
    section,
    meta,
    enabled,
    onError,
    ...options
  }: Options<T> & {
    otherUserId: number;
    enabled: boolean;
    section?: SectionType;
    meta?: {
      id: number;
      url?: string;
      prompt?: string;
      response?: string;
      insight_text?: string;
    };
  } = {
    otherUserId: 0,
    enabled: false,
  }
) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const matchEquationQuery = useQuery({
    queryKey: QueryKeyGenerator.AICompliment(otherUserId),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (otherUserId === 0) {
        return { compliments: [] };
      }
      const data = await getComplimentForMatchV3({
        otherUserId,
        section,
        meta,
      });
      return data;
    },
    enabled: isSignedIn && enabled,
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
    onSuccess: () => {},
    ...options,
  });

  return matchEquationQuery;
};

export default useGetAIComplimentQuery;
