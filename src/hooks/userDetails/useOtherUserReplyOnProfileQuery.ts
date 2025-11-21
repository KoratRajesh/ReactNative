import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { getProfileReplyEnableForChat } from '@api';
import { useAuth, useSignInStatus } from '../auth';

type APIResponse = Awaited<ReturnType<typeof getProfileReplyEnableForChat>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  userId?: number;
}

const useOtherUserReplyOnProfileQuery = <T = QueryData>({
  userId,
  onError,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const replyOnProfileQuery = useQuery({
    queryKey: QueryKeyGenerator.OtherUserReplyOnProfile(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (!userId) return false;
      const data = await getProfileReplyEnableForChat({
        authToken,
        userId,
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

  return replyOnProfileQuery;
};

export default useOtherUserReplyOnProfileQuery;
