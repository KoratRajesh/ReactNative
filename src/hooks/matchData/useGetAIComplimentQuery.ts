import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import {
  AiComplimentMeta,
  getComplimentForMatchV3,
  SectionType,
} from '@api/v1';
import { useQueryClient } from '@providers';

type APIResponse = Awaited<ReturnType<typeof getComplimentForMatchV3>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}
const mergeComplimentData = (
  oldData: QueryData,
  newData: QueryData
): QueryData => {
  if (!oldData) return newData;
  const merged: QueryData = { ...oldData };
  for (const sectionKey of Object.keys(newData) as SectionType[]) {
    merged[sectionKey] = {
      ...(oldData[sectionKey] || {}),
      ...(newData[sectionKey] || {}),
    };
  }
  console.log('====> MERGED_DATA__', JSON.stringify(merged));
  return merged;
};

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
    meta?: AiComplimentMeta;
  } = {
    otherUserId: 0,
    enabled: false,
  }
) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const clubbedKey = QueryKeyGenerator.AIComplimentData(otherUserId);
  const apiKey = QueryKeyGenerator.AICompliment(otherUserId);
  const queryClient = useQueryClient();

  const queryFn = async (params?: {
    section?: SectionType;
    meta?: AiComplimentMeta;
  }) => {
    if (!authToken) throw new Error('User not authenticated!');
    if (otherUserId === 0) return {} as QueryData;

    return await getComplimentForMatchV3({
      otherUserId,
      section: params?.section ?? section,
      meta: params?.meta ?? meta,
    });
  };

  const matchEquationQuery = useQuery({
    queryKey: apiKey,
    queryFn: () => queryFn(),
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
    onSuccess: (newData) => {
      console.log('====> NEW_DATA__', JSON.stringify(newData));
      queryClient.setQueryData<QueryData>(clubbedKey, (oldData) =>
        mergeComplimentData(oldData as QueryData, newData as QueryData)
      );
    },
    ...options,
  });

  const refetchWithParams = async (
    newSection?: SectionType,
    newMeta?: AiComplimentMeta
  ) => {
    const newData = await queryFn({
      section: newSection,
      meta: newMeta,
    });
    console.log('====> REFETCH_DATA__', JSON.stringify(newData));
    queryClient.setQueryData<QueryData>(clubbedKey, (oldData) =>
      mergeComplimentData(oldData as QueryData, newData)
    );
    return newData;
  };
  return { ...matchEquationQuery, refetchWithParams };
};

export default useGetAIComplimentQuery;
