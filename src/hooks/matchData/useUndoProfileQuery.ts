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
}

const useUndoProfileQuery = <T = QueryData>({
  onError,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const isEnabled = true;
  const authToken = useAuth((auth) => auth.token);
  const varient: 'A' | 'B' = 'A';

  const undoProfileQuery = useQuery({
    queryKey: QueryKeyGenerator.UndoProfiles(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await getUndoProfiles({
        authToken,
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

  return {
    data: undoProfileQuery.data,
    undoVariant: varient,
  };
};

export default useUndoProfileQuery;
export type { QueryData as UndoProfileQueryData };
