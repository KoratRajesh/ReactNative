import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';
import { getUndoProfiles } from '@api';

type APIResponse = Awaited<ReturnType<typeof getUndoProfiles>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
  flow: 'SCHMOOZED_YOU' | 'PENDING_MATCH' | 'SHORTCUT';
}

const useUndoProfileQuery = <T = QueryData>({
  flow,
  onError,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const isEnabled = false;
  const authToken = useAuth((auth) => auth.token);

  const undoProfileQuery = useQuery({
    queryKey: QueryKeyGenerator.UndoProfiles(flow),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await getUndoProfiles({
        authToken,
        flow,
      });
      return data;
    },
    enabled: isSignedIn && isEnabled,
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
      Logger.error({
        error: new Error('Failed to fetch undo profiles'),
      });
    },
    ...options,
  });
  return undoProfileQuery;
};

export default useUndoProfileQuery;
export type { QueryData as UndoProfileQueryData };
