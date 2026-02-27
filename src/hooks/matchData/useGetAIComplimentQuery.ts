import {
  AiComplimentForMatchDataRaw,
  AiComplimentMeta,
  SectionType,
  getComplimentForMatchV3,
} from '@api/v1';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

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

export const EMPTY_AI_DATA: AiComplimentForMatchDataRaw = {
  POV_MEMES: {},
  PHOTO_DUMP: {},
  PROMPTS: {},
  WATCHLIST: {},
  ARTISTS: {},
  UGC_MEMES: {},
  USER_MEME_INSIGHTS: {},
  USER_INTERESTS: {},
  BIO: {},
};

const mergeComplimentData = (
  oldData: QueryData,
  newData: QueryData
): QueryData => {
  if (!oldData) oldData = EMPTY_AI_DATA;
  const merged: QueryData = { ...oldData };

  for (const sectionKey of Object.keys(newData) as SectionType[]) {
    merged[sectionKey] = { ...(oldData[sectionKey] || {}) };
    for (const itemId of Object.keys(newData[sectionKey] || {})) {
      const oldItem = oldData[sectionKey]?.[itemId];
      const newRaw = newData[sectionKey]?.[itemId];
      const newItem = Array.isArray(newRaw)
        ? { compliments: newRaw, retryCount: 0, updatedList: [] }
        : {
            compliments: newRaw.compliments ?? [],
            retryCount: newRaw.retryCount ?? 0,
            updatedList: newRaw.updatedList ?? [],
          };

      // Create a map to deduplicate by suggestion_id
      const complimentsMap = new Map();
      [...(oldItem?.compliments ?? []), ...(newItem.compliments ?? [])].forEach(
        (item) => {
          const id = typeof item === 'string' ? item : item.suggestion_id;
          if (!complimentsMap.has(id)) {
            complimentsMap.set(id, item);
          }
        }
      );
      const uniqueCompliments = Array.from(complimentsMap.values());

      let mergedUpdatedList;
      const firstApiArrival =
        (oldItem?.compliments?.length ?? 0) === 0 &&
        newItem.compliments.length > 0 &&
        !oldItem?.hasApiDataArrived;

      if (firstApiArrival) {
        mergedUpdatedList = [];
      } else {
        const updatedMap = new Map();
        [
          ...(oldItem?.updatedList ?? []),
          ...(newItem.updatedList ?? []),
        ].forEach((item) => {
          const id = typeof item === 'string' ? item : item.suggestion_id;
          if (!updatedMap.has(id)) {
            updatedMap.set(id, item);
          }
        });
        mergedUpdatedList = Array.from(updatedMap.values());
      }

      merged[sectionKey]![itemId] = {
        compliments: uniqueCompliments,
        retryCount: oldItem?.retryCount ?? newItem.retryCount ?? 0,
        updatedList: mergedUpdatedList,
        hasApiDataArrived:
          (oldItem?.hasApiDataArrived ?? false) ||
          newItem.compliments.length > 0,
      };
    }
  }
  return merged;
};

const useGetAIComplimentQuery = <T = QueryData>(
  {
    otherUserId,
    section,
    meta,
    forPoke,
    enabled,
    onError,
    ...options
  }: Options<T> & {
    otherUserId: number;
    enabled: boolean;
    section?: SectionType;
    meta?: AiComplimentMeta;
    forPoke?: boolean;
  } = {
    otherUserId: 0,
    enabled: false,
  }
) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const apiKey = QueryKeyGenerator.AICompliment(otherUserId);
  const clubbedKey = QueryKeyGenerator.AIComplimentData(otherUserId);

  const queryFn = async (params?: {
    section?: SectionType;
    meta?: AiComplimentMeta;
    forPoke?: boolean;
  }) => {
    if (!authToken) throw new Error('User not authenticated!');
    if (otherUserId === 0) return {} as QueryData;

    return await getComplimentForMatchV3({
      otherUserId,
      section: params?.section ?? section,
      meta: params?.meta ?? meta,
      forPoke: params?.forPoke ?? forPoke,
    });
  };

  const query = useQuery({
    queryKey: apiKey,
    queryFn: () => queryFn(),
    enabled: isSignedIn && enabled,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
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
      Logger.error({ error: error as Error });
    },
    onSuccess: (newData) => {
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
    const newData = await queryClient.fetchQuery(apiKey, () =>
      queryFn({ section: newSection, meta: newMeta })
    );
    queryClient.setQueryData<QueryData>(clubbedKey, (oldData) =>
      mergeComplimentData(oldData as QueryData, newData)
    );
    return newData;
  };
  const mergedData = queryClient.getQueryData<QueryData>(clubbedKey);

  return {
    ...query,
    refetchWithParams,
    data: mergedData,
  };
};

export default useGetAIComplimentQuery;
export { QueryData as AiComplimentModel };
