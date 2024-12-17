import { useCallback } from 'react';
import { Props } from './types';
import { useFocusEffect } from '@react-navigation/native';
import { SchmoozedYouCacheData } from '../useSchmoozedYouCache';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const useSchmoozedYouTabVisit = ({ fetchNewMatches }: Props) => {
  const queryClient = useQueryClient();
  const key = QueryKeyGenerator.SchmoozedYouCache();

  const fetchMatches = useCallback(() => {
    console.log('fetching matches');
    if (!fetchNewMatches) return;
    fetchNewMatches();
  }, [fetchNewMatches]);

  const updateVisitCounter = useCallback(
    (count: number, isDelta: boolean = false) => {
      queryClient.setQueryData<SchmoozedYouCacheData>(key, (prev) => {
        if (!prev) {
          return prev;
        }
        return {
          ...prev,
          visitCounter: !isDelta ? count : prev.visitCounter + count,
        };
      });
    },
    [queryClient, key]
  );

  const registerVisit = useCallback(() => {
    updateVisitCounter(1, true);
  }, [updateVisitCounter]);

  const resetCounter = useCallback(() => {
    updateVisitCounter(0);
    queryClient.setQueryData<SchmoozedYouCacheData>(key, (prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        navigatedToReactionScreen: null,
        hasReactedToMatch: null,
      };
    });
  }, [queryClient, updateVisitCounter, key]);

  const handleScreenFocus = useCallback(() => {
    console.log(primitiveStorage.getString(MetaInfoStorageKeys.LastRouteName));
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
    if (!queryData || !queryData.currentVisitStartTime) return;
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
      handleScreenFocus();
      const queryData = queryClient.getQueryData<SchmoozedYouCacheData>(key);
      if (!queryData) return;

      const conditionOne = queryData.visitCounter === 3;
      const conditionTwo =
        queryData.lastVisitDuration > 10 &&
        primitiveStorage.getString(MetaInfoStorageKeys.LastRouteName) ===
          'ReactToMatch' &&
        queryData.lastReactionStatus === 'NA';

      console.log({ conditionOne, conditionTwo });

      const shouldFetchNewMatches = conditionOne || conditionTwo;

      if (shouldFetchNewMatches) {
        fetchMatches();
        resetCounter();
      }

      const timeout = setTimeout(() => {
        registerVisit();
      }, 3000);

      return () => {
        clearTimeout(timeout);
        handleScreenBlur(); // Capture end time when screen is blurred
      };
    }, [
      fetchMatches,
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
