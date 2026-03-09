import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { getPendingMatches, getWidget } from '@api';
import { useAuth, useSignInStatus } from '../auth';

import { MemeSwipeCountManager } from '@managers';
import { useQueryClient } from '@providers';
import { useRef } from 'react';

type APIResponse = Awaited<ReturnType<typeof getPendingMatches>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const usePendingMatches = <T = QueryData>({
  onError,
  onSuccess,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const pendingMatchIdsRef = useRef(new Set<number>());
  const schmoozedYouMatchIdsRef = useRef(new Set<number>());

  const queryClient = useQueryClient();
  const pendingMatchQuery = useQuery({
    queryKey: QueryKeyGenerator.PendingMatches(),
    queryFn: async ({ queryKey }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const oldPendingMatchList = primitiveStorage.getString(
        MetaInfoStorageKeys.MatchRecData
      );
      if (oldPendingMatchList) {
        const oldMatchRecTimestamp = primitiveStorage.getNumber(
          MetaInfoStorageKeys.MatchRecTimestamp
        );
        if (
          oldMatchRecTimestamp &&
          Date.now() - oldMatchRecTimestamp < 1000 * 60 * 60 * 4 &&
          JSON.parse(oldPendingMatchList).length > 0
        ) {
          const widget = await getWidget();
          return {
            showTravelPassCard: false,
            matchEquation: [0, 0],
            matchWidget: widget ?? null,
            schmoozedYouList: [],
            pendingMatchList: JSON.parse(oldPendingMatchList),
          };
        } else {
          primitiveStorage.delete(MetaInfoStorageKeys.MatchRecData);
          primitiveStorage.delete(MetaInfoStorageKeys.MatchRecTimestamp);
        }
      }
      if (MemeSwipeCountManager.swipeCount <= 0) {
        const widget = await getWidget();
        return {
          showTravelPassCard: false,
          matchEquation: [0, 0],
          matchWidget: widget ?? null,
          schmoozedYouList: [],
          pendingMatchList: [],
        };
      }
      const { pendingMatchList, schmoozedYouList, ...data } =
        await getPendingMatches({
          authToken,
        });

      primitiveStorage.set(MetaInfoStorageKeys.MatchFetchTimeStamp, Date.now());

      const oldData = queryClient.getQueryData<QueryData>(queryKey);
      if (data.matchEquation) {
        queryClient.setQueryData(
          QueryKeyGenerator.MatchEquation(),
          (prev: { equation: number[] }) => {
            if (!prev) return;
            return {
              equation: [
                prev.equation[0],
                data.matchEquation ? data.matchEquation[1] : prev.equation[1],
              ],
            };
          }
        );
      }

      const updatedPendingMatchList = [...(oldData?.pendingMatchList ?? [])];
      const updatedSchmoozedYouList = [...(oldData?.schmoozedYouList ?? [])];

      schmoozedYouList.forEach((matchData) => {
        if (
          !schmoozedYouMatchIdsRef.current.has(
            matchData.otherUserProfile.userId
          )
        ) {
          updatedSchmoozedYouList.push(matchData);
          schmoozedYouMatchIdsRef.current.add(
            matchData.otherUserProfile.userId
          );
        }
      });

      // There are chances that the matches are already present in the list. So, we need to filter them out. And hence we maintain a set of userIds of the pending matches. If the userId is already present in the set, we don't add it to the list.
      pendingMatchList.forEach((matchData) => {
        if (
          !pendingMatchIdsRef.current.has(matchData.otherUserProfile.userId)
        ) {
          updatedPendingMatchList.push(matchData);
          pendingMatchIdsRef.current.add(matchData.otherUserProfile.userId);
        }
      });
      primitiveStorage.set(
        MetaInfoStorageKeys.MatchRecData,
        JSON.stringify(updatedPendingMatchList)
      );
      primitiveStorage.set(MetaInfoStorageKeys.MatchRecTimestamp, Date.now());
      return {
        ...data,
        pendingMatchList: updatedPendingMatchList,
        schmoozedYouList: updatedSchmoozedYouList,
      };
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
    onError: (error) => {
      if (onError) {
        onError(error);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data) => {
      if (onSuccess) {
        onSuccess(data);
      }
    },
    ...options,
  });

  return pendingMatchQuery;
};

export default usePendingMatches;
export type { QueryData as PendingMatchQueryData };
