import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { QueryClient, UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';
import useSchmoozedYouDataHandler from './useSchmoozedYouDataHandler';
import { ProfileFullData } from './useGetProfileFullData';
import { useEffect, useRef } from 'react';
import firestore from '@react-native-firebase/firestore';
import { useQueryClient } from '@providers';
import { MatchProfile } from '@api/v3/matches/types';

type APIResponse = {
  userVariant?: string;
  schmoozedYou?: MatchProfile;
  pendingMatch?: MatchProfile;
  shortcut?: MatchProfile;
  aiSearch?: MatchProfile;
};

type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const globalIdCounts = new Map<number, number>();
let globalBatchListener: {
  unsubscribe: () => void;
  ids: number[];
} | null = null;
let lastQueryClient: QueryClient | null = null;

const syncBatchListener = () => {
  if (!lastQueryClient) return;
  const currentIds = Array.from(globalIdCounts.keys()).sort((a, b) => a - b);
  if (currentIds.length === 0) {
    if (globalBatchListener) {
      globalBatchListener.unsubscribe();
      globalBatchListener = null;
    }
    return;
  }
  const idsJson = JSON.stringify(currentIds);
  if (
    globalBatchListener &&
    JSON.stringify(globalBatchListener.ids) === idsJson
  ) {
    return;
  }
  // Re-subscribe
  if (globalBatchListener) {
    globalBatchListener.unsubscribe();
  }
  const queryClient = lastQueryClient;

  const unsubscribe = firestore()
    .collection('user-profiles')
    .where(firestore.FieldPath.documentId(), 'in', currentIds.map(String))
    .onSnapshot((snapshot) => {
      snapshot.forEach((doc) => {
        const userId = Number(doc.id);
        const userInfo = doc.data();

        if (!userInfo?.is_deleted) return;

        // Remove from Undo Snooze cache
        queryClient.setQueryData<QueryData>(
          QueryKeyGenerator.UndoSnoozeProfiles(),
          (oldData) => {
            if (!oldData) return oldData;

            let changed = false;
            const newData = { ...oldData };

            if (newData.schmoozedYou?.otherUserProfile?.userId === userId) {
              newData.schmoozedYou = undefined;
              changed = true;
            }

            if (newData.pendingMatch?.otherUserProfile?.userId === userId) {
              newData.pendingMatch = undefined;
              changed = true;
            }

            if (newData.shortcut?.otherUserProfile?.userId === userId) {
              newData.shortcut = undefined;
              changed = true;
            }
            if (newData.aiSearch?.otherUserProfile?.userId === userId) {
              newData.aiSearch = undefined;
              changed = true;
            }

            return changed ? newData : oldData;
          }
        );

        // Remove from profile cache
        const profileKey = QueryKeyGenerator.ProfileFullData();
        const profileCache =
          queryClient.getQueryData<ProfileFullData>(profileKey);

        if (profileCache?.[userId]) {
          const newCache = { ...profileCache };
          delete newCache[userId];
          queryClient.setQueryData(profileKey, newCache);
        }
      });
    });

  globalBatchListener = { unsubscribe, ids: currentIds };
};

let syncScheduled = false;
const scheduleSync = () => {
  if (syncScheduled) return;
  syncScheduled = true;
  queueMicrotask(() => {
    syncScheduled = false;
    syncBatchListener();
  });
};

const ensureProfileListener = (userId: number, queryClient: QueryClient) => {
  lastQueryClient = queryClient;
  globalIdCounts.set(userId, (globalIdCounts.get(userId) || 0) + 1);
  scheduleSync();
};

const releaseProfileListener = (userId: number) => {
  const count = globalIdCounts.get(userId) || 0;
  if (count <= 1) {
    globalIdCounts.delete(userId);
  } else {
    globalIdCounts.set(userId, count - 1);
  }
  scheduleSync();
};

const useUndoProfileQuery = <T = QueryData>({
  onError,
  ...options
}: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const { addProfilesToCache } = useSchmoozedYouDataHandler();
  const queryClient = useQueryClient();
  const ownedIdsRef = useRef<Set<number>>(new Set());

  const undoProfileQuery = useQuery({
    queryKey: QueryKeyGenerator.UndoSnoozeProfiles(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = {} as APIResponse;
      if (data.schmoozedYou) {
        addProfilesToCache([data.schmoozedYou]);
      }
      return data;
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: retryCondition,
    retryDelay: retryDelayCondition,
    staleTime: Infinity,
    cacheTime: Infinity,
    onError: (error) => {
      onError?.(error);
      Logger.error({
        error: new Error('Failed to fetch undo profiles'),
      });
    },
    ...options,
  });

  // Diff-based listener management
  useEffect(() => {
    if (!isSignedIn || !undoProfileQuery.data) return;
    const data = undoProfileQuery.data as unknown as QueryData;
    const nextIds = new Set<number>(
      [
        data.schmoozedYou?.otherUserProfile?.userId,
        data.pendingMatch?.otherUserProfile?.userId,
        data.shortcut?.otherUserProfile?.userId,
      ].filter(Boolean) as number[]
    );

    const prevIds = ownedIdsRef.current;
    // Remove no-longer-needed listeners
    prevIds.forEach((id) => {
      if (!nextIds.has(id)) {
        releaseProfileListener(id);
        prevIds.delete(id);
      }
    });

    // Add new listeners
    nextIds.forEach((id) => {
      if (!prevIds.has(id)) {
        ensureProfileListener(id, queryClient);
        prevIds.add(id);
      }
    });
  }, [isSignedIn, undoProfileQuery.data, queryClient]);

  useEffect(() => {
    const ownedIds = ownedIdsRef.current;
    return () => {
      ownedIds.forEach((id) => {
        releaseProfileListener(id);
      });
      ownedIds.clear();
    };
  }, []);

  return undoProfileQuery.data;
};

export default useUndoProfileQuery;
export type { QueryData as UndoProfileQueryData };
