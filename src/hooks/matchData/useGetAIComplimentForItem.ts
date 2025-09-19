import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import {
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';
import {
  AiComplimentMeta,
  getComplimentForMatchV3,
  SectionType,
} from '@api/v1';
import { useCallback } from 'react';

type APIResponse = Awaited<ReturnType<typeof getComplimentForMatchV3>>;
type QueryData = APIResponse;

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useGetAIComplimentForItem = <T = QueryData>({
  otherUserId,
  section,
  meta,
  enabled,
  onError,
  ...options
}: Options<T> & {
  otherUserId: number;
  enabled?: boolean;
  section?: SectionType;
  meta?: AiComplimentMeta;
}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const queryKey = QueryKeyGenerator.AICompliment(otherUserId);

  const cachedData = queryClient.getQueryData<APIResponse>(queryKey);

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      if (!authToken) throw new Error('User not authenticated!');
      if (otherUserId === 0) return { compliments: [] };

      const data = await getComplimentForMatchV3({
        otherUserId,
        section,
        meta,
      });

      queryClient.setQueryData(queryKey, data);
      return data;
    },
    enabled: isSignedIn && enabled !== false && !cachedData,
    initialData: cachedData,
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    cacheTime: Infinity,
    retry: retryCondition,
    retryDelay: retryDelayCondition,
    onError: (error) => {
      onError?.(error);
      Logger.error({ error: error as Error });
    },
    ...options,
  });

  const fetchMore = useCallback(
    async (params?: { section?: SectionType; meta?: AiComplimentMeta }) => {
      if (!authToken) throw new Error('User not authenticated!');
      if (otherUserId === 0) return;

      const data = await getComplimentForMatchV3({
        otherUserId,
        section: params?.section,
        meta: params?.meta,
      });

      queryClient.setQueryData(queryKey, (old: APIResponse | undefined) => {
        if (!old) return data;
        const merged: APIResponse = { ...old };
        for (const sec of Object.keys(data) as SectionType[]) {
          merged[sec] = {
            ...(old[sec] ?? {}),
            ...data[sec],
          };
        }
        return merged;
      });

      return data;
    },
    [authToken, otherUserId, queryClient, queryKey]
  );

  return {
    ...query,
    fetchMore,
    cachedData: query.data ?? cachedData,
  };
};

export default useGetAIComplimentForItem;
