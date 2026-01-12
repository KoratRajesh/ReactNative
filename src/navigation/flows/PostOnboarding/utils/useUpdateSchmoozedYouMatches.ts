import {
  SchmoozedYouCacheData,
  SchmoozedYouMatchesV2QueryData,
  useAuth,
  useSchmoozedYouMatchesV2,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

import { getSingleSchmoozedYouMatch } from '@api';
import type { MatchProfile } from '@api/v3/matches/types';
import { useQueryClient } from '@providers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { QueryKeyGenerator } from '@utils';
import { useCallback } from 'react';
import Toast from 'react-native-toast-message';

const useUpdateSchmoozedYouMatches = () => {
  const queryClient = useQueryClient();
  const authToken = useAuth((auth) => auth.token);
  const { data, refetch, isFetching } = useSchmoozedYouMatchesV2();

  const fetchMatchData = useCallback(
    async (userId: number) => {
      if (!authToken) return;
      const data = await getSingleSchmoozedYouMatch({
        authToken: authToken,
        otherUserId: userId,
      });
      return data;
    },
    [authToken]
  );

  const addMatchToOthers = useCallback(
    (matchData: MatchProfile) => {
      if (!matchData) return;
      const queryKey = QueryKeyGenerator.SchmoozedYouBucketedMatches();
      queryClient.setQueryData<SchmoozedYouMatchesV2QueryData>(
        queryKey,
        (data) => {
          if (!data) return data;
          return {
            ...data,
            bucketedSyMatches: data.bucketedSyMatches.map((bucket, index) => {
              if (index === data.bucketedSyMatches.length - 1) {
                return {
                  ...bucket,
                  matches: [...bucket.matches, matchData],
                };
              }
              return bucket;
            }),
          };
        }
      );
    },
    [queryClient]
  );

  const addMatchToRecents = useCallback(
    (matchData: MatchProfile) => {
      const queryKey = QueryKeyGenerator.SchmoozedYouCache();
      queryClient.setQueryData<SchmoozedYouCacheData>(queryKey, (data) => {
        if (!data) return data;

        const existingMatches = [...data.recentMatches];
        const existingUserIds = existingMatches.map(
          (match) => match.otherUserProfile.userId
        );

        // If the match is already in recents, do nothing
        if (existingUserIds.includes(matchData.otherUserProfile.userId)) {
          return data;
        }

        // If there are already 2 recent matches, move the last one to the last bucket
        if (existingMatches.length === 2) {
          const matchToMove = existingMatches.pop();

          // Add the last recent match to the last bucket's last item
          if (matchToMove) {
            addMatchToOthers(matchToMove);
          }

          // Add the new match as the first recent match
          existingMatches.unshift(matchData);
        } else {
          // If there are fewer than 2 recent matches, simply add the new match to the front
          existingMatches.unshift(matchData);
        }

        return {
          ...data,
          recentMatches: existingMatches,
        };
      });
    },
    [addMatchToOthers, queryClient]
  );

  const isAlreadyInCache = useCallback(
    (userId: number) => {
      const queryKey = QueryKeyGenerator.SchmoozedYouBucketedMatches();
      const data =
        queryClient.getQueryData<SchmoozedYouMatchesV2QueryData>(queryKey);
      return data?.bucketedSyMatches.some((bucket) =>
        bucket.matches.some((match) => match.otherUserProfile.userId === userId)
      );
    },
    [queryClient]
  );

  const updateMatchesData = useCallback(
    async (
      userId: number,
      showToast: boolean = false,
      onPressToastViewProfile: () => void
    ) => {
      const isCached = isAlreadyInCache(userId);
      if (isCached) return;
      const matchData = await fetchMatchData(userId);
      if (!matchData) return;

      const allMatchesIds = queryClient
        .getQueryData<SchmoozedYouMatchesV2QueryData>(
          QueryKeyGenerator.SchmoozedYouBucketedMatches()
        )
        ?.bucketedSyMatches.flatMap((bucket) =>
          bucket.matches.map((match) => match.otherUserProfile.userId)
        );
      if (showToast && !allMatchesIds?.includes(userId)) {
        Toast.show({
          props: {
            profilePicUrl:
              matchData?.otherUserProfile.userMedia[0]?.photoUrl ?? '',
            name: matchData?.otherUserProfile.firstName ?? '',
            onPressView: () => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.SchmoozedYouScreen,
                eventName: 'Snackbar Clicked',
              });
              onPressToastViewProfile();
            },
          },
          type: 'schmoozedYouToast',
          topOffset: 60,
        });
      }
      if (
        allMatchesIds?.length === 0 &&
        data?.totalSyMatchesCount === 0 &&
        !isFetching
      ) {
        primitiveStorage.set(MetaInfoStorageKeys.SYRefetchCondition, 'refetch');
        refetch();
      } else {
        addMatchToRecents(matchData);
      }
      queryClient.setQueryData<SchmoozedYouMatchesV2QueryData>(
        QueryKeyGenerator.SchmoozedYouBucketedMatches(),
        (data) => {
          if (!data) return data;
          return {
            ...data,
            totalSyMatchesCount: data.totalSyMatchesCount + 1,
          };
        }
      );
    },
    [
      addMatchToRecents,
      data,
      fetchMatchData,
      isAlreadyInCache,
      isFetching,
      queryClient,
      refetch,
    ]
  );

  return { updateMatchesData };
};

export default useUpdateSchmoozedYouMatches;
