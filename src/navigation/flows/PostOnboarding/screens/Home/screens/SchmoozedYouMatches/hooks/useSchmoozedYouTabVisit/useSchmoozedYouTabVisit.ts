import { useCallback, useMemo } from 'react';

import { useFocusEffect } from '@react-navigation/native';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

import { Props } from './types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { SchmoozedYouCacheData } from '@hooks';

const useSchmoozedYouTabVisit = ({ fetchNewMatches }: Props) => {
  const queryClient = useQueryClient();
  const key = useMemo(() => QueryKeyGenerator.SchmoozedYouCache(), []);

  const updateVisitCounter = useCallback(
    (count: number, isDelta: boolean = false) => {
      queryClient.setQueryData<SchmoozedYouCacheData>(key, (prev) => {
        if (!prev) return prev;
        const newCount = !isDelta ? count : prev.visitCounter + count;
        return {
          ...prev,
          visitCounter: newCount,
        };
      });
    },
    [queryClient, key]
  );

  const registerVisit = useCallback(() => {
    // Increment visit counter
    updateVisitCounter(1, true);
  }, [updateVisitCounter]);

  const resetCounter = useCallback(() => {
    updateVisitCounter(0);
    queryClient.setQueryData<SchmoozedYouCacheData>(key, (prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        isGoingToReactToMatch: false,
        didSchmoozeSomeoneInLastVisit: false,
        didVisitProfileInLastVisit: false,
        viewedProfileIds: new Set<number>(),
        profileVisitSet: new Set<{ userId: number; didTakeAction: boolean }>(),
        recentMatches: [],
        hasUserDismissedReactionNudge: false,
      };
    });
  }, [queryClient, updateVisitCounter, key]);

  const handleScreenFocus = useCallback(() => {
    queryClient.setQueryData<SchmoozedYouCacheData>(key, (prev) => {
      if (!prev) return prev;
      const newData: SchmoozedYouCacheData = {
        ...prev,
        currentVisitStartTime: Date.now(),
      };
      return newData;
    });
  }, [queryClient, key]);

  const handleScreenBlur = useCallback(() => {
    const queryData = queryClient.getQueryData<SchmoozedYouCacheData>(key);

    if (
      !queryData ||
      !queryData.currentVisitStartTime ||
      queryData.isGoingToReactToMatch
    ) {
      return;
    }
    const visitEndTime = Date.now();
    const previousVisitDuration =
      (visitEndTime - queryData?.currentVisitStartTime) / 1000;
    const newVisitTime = null;
    queryClient.setQueryData<SchmoozedYouCacheData>(key, (prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        currentVisitStartTime: newVisitTime,
        lastVisitDuration: previousVisitDuration,
      };
    });
  }, [queryClient, key]);

  useFocusEffect(
    useCallback(() => {
      const queryData = queryClient.getQueryData<SchmoozedYouCacheData>(key);
      const cameFromMatchProfile =
        primitiveStorage.getString(MetaInfoStorageKeys.LastRouteName) ===
        'ReactToMatch';
      if (!queryData || cameFromMatchProfile) return;
      handleScreenFocus();

      const visitCounterCondition = queryData.visitCounter === 3;
      const longEngagementCondition =
        // queryData.lastVisitDuration > 10 &&
        queryData.didVisitProfileInLastVisit &&
        !queryData.didSchmoozeSomeoneInLastVisit;

      const shouldFetchNewMatches =
        visitCounterCondition || longEngagementCondition;

      primitiveStorage.set(
        MetaInfoStorageKeys.SYRefetchCondition,
        visitCounterCondition ? 'visit_counter' : 'long_engagement'
      );

      if (shouldFetchNewMatches && fetchNewMatches) {
        fetchNewMatches();
        resetCounter();
      }

      const timeout = setTimeout(() => {
        registerVisit();
      }, 2000);

      return () => {
        clearTimeout(timeout);
        handleScreenBlur();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
      handleScreenBlur,
      handleScreenFocus,
      queryClient,
      registerVisit,
      resetCounter,
      key,
    ])
  );
};

export default useSchmoozedYouTabVisit;
