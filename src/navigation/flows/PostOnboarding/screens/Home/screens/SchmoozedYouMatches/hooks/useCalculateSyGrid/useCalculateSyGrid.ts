import {
  SchmoozedYouCacheData,
  SchmoozedYouMatchesV2QueryData,
  useFetchInitData,
  useReactedMatchesCache,
  useSchmoozedYouCache,
  useSchmoozedYouDataHandler,
  useSchmoozedYouMatchesV2,
  useViewProfileMutation,
} from '@hooks';
import { useCallback, useMemo, useState } from 'react';

import { MatchReaction } from '@types';
import { QueryKeyGenerator } from '@utils';
import { SyMiniViewProfile } from '@api/v3/matches/types';
import { getGridMatches } from '../../utils';
import { useQueryClient } from '@tanstack/react-query';

const hasMatchId = (
  matchSet: Set<{ matchId: number; reaction: MatchReaction }>,
  targetMatchId: number
): boolean => {
  if (!matchSet) return false;
  return [...matchSet].some(({ matchId }) => matchId === targetMatchId);
};

const useCalculateSyGrid = (providedData?: SchmoozedYouMatchesV2QueryData) => {
  // If data is provided, use it; otherwise fetch it using the hook
  const hookResult = useSchmoozedYouMatchesV2({
    enabled: !providedData, // Only fetch if data is not provided
  });
  const data = providedData ?? hookResult.data;
  const { data: initData } = useFetchInitData({});
  const { getDataForUserIds } = useSchmoozedYouDataHandler();
  const schmoozedYouConfig = initData?.schmoozedYouConfig;
  const queryClient = useQueryClient();

  const MATCHES_PER_PAGE = useMemo(() => {
    if (!schmoozedYouConfig) return 12;

    return schmoozedYouConfig.totalSyMatchesPerPage;
  }, [schmoozedYouConfig]);

  // const COMPLIMENT_SLOTS = useMemo(() => {
  //   if (!schmoozedYouConfig) return 4;

  //   return schmoozedYouConfig.complimentsSlotSize;
  // }, [schmoozedYouConfig]);

  const [totalMatchesCount, setTotalMatchesCount] = useState(0);
  const { data: reactedMatchesCache } = useReactedMatchesCache({});
  const { data: syCacheData } = useSchmoozedYouCache({
    select: (data) => ({
      recentMatches: data.recentMatches,
      currentSyGrid: data.currentSyGrid,
    }),
  });
  const { mutate: viewProfile, calculateActualNewIds } = useViewProfileMutation(
    {}
  );

  const recentMatches = useMemo(() => {
    return syCacheData?.recentMatches ?? [];
  }, [syCacheData?.recentMatches]);

  const matchList = useMemo(() => {
    if (!data) return { result: [], lockedMatches: [] };

    const uniqueMatches = new Set();
    const result: SyMiniViewProfile[] = [];

    const { data: topMatches, totalMatchesCount } = getGridMatches(
      data.bucketedSyMatches,
      MATCHES_PER_PAGE
    );
    setTotalMatchesCount(totalMatchesCount);

    topMatches.forEach((match) => {
      const identifier = match.otherUserProfile.userId;

      // If match is already processed or has been reacted to, skip it
      const isAlreadyProcessed = uniqueMatches.has(identifier);
      const isReactedMatch = reactedMatchesCache
        ? hasMatchId(reactedMatchesCache.schmoozedYouMatches, identifier) ||
          hasMatchId(reactedMatchesCache.pendingMatchScmYouRec, identifier)
        : false;

      if (!isAlreadyProcessed && !isReactedMatch) {
        uniqueMatches.add(identifier);
        result.push(match);
      }
    });

    const lockedMatches: SyMiniViewProfile[] = [];

    const gridSet = new Set(result.map((item) => item.otherUserProfile.userId));
    for (const item of data.bucketedSyMatches.flatMap((item) => item.matches)) {
      if (!gridSet.has(item.otherUserProfile.userId)) {
        lockedMatches.push(item);
      }
      if (lockedMatches.length === 2) {
        break;
      }
    }

    return { result, lockedMatches };
  }, [MATCHES_PER_PAGE, data, reactedMatchesCache]);

  const sections = useMemo(() => {
    if (!data) return [];
    const { bucketedSyMatches, userHasUnlimitedLikes } = data;
    const results: {
      title: string;
      data: SyMiniViewProfile[];
      startIndex: number;
      bucketName: string;
      bucketId: number;
      representsHorizontalScroll: boolean;
    }[] = [];
    let startIndex = 0;
    const lockedMatches: SyMiniViewProfile[] = [];

    // Process each bucket from backend directly
    bucketedSyMatches.forEach((bucket) => {
      const unlockedCount = userHasUnlimitedLikes
        ? bucket.matches.length
        : bucket.unlockedLimit;
      const unlocked = bucket.matches.slice(0, unlockedCount);
      const locked = bucket.matches.slice(
        unlockedCount,
        unlockedCount + (userHasUnlimitedLikes ? 0 : 2)
      );

      // Add unlocked matches as a section if they exist
      if (unlocked.length > 0) {
        // Inject recent matches if this is the first non-special bucket
        const recentMatchIds = new Set(
          recentMatches.map((m) => m.otherUserProfile.userId)
        );
        const data =
          bucket.name !== 'POKE' &&
          bucket.name !== 'COMPLIMENTED' &&
          bucket.name !== 'SUPERLIKED' &&
          recentMatches.length > 0 &&
          results.filter(
            (r) =>
              r.bucketName !== 'POKE' &&
              r.bucketName !== 'COMPLIMENTED' &&
              r.bucketName !== 'SUPERLIKED'
          ).length === 0
            ? [
                ...recentMatches,
                ...unlocked.filter(
                  (m) => !recentMatchIds.has(m.otherUserProfile.userId)
                ),
              ]
            : unlocked;

        results.push({
          title: bucket.name,
          data,
          startIndex,
          bucketName: bucket.name,
          bucketId: bucket.id,
          representsHorizontalScroll:
            bucket.name === 'POKE' || bucket.name === 'COMPLIMENTED',
        });
        startIndex += data.length;
      }

      // Collect locked matches
      lockedMatches.push(...locked);
    });

    // Add locked matches section if any
    if (lockedMatches.length > 0) {
      console.log(
        '======>>> Adding locked matches section:',
        lockedMatches.length
      );
      results.push({
        title: 'locked-matches',
        data: lockedMatches.slice(0, 2),
        startIndex,
        bucketName: 'locked-matches',
        bucketId: -1,
        representsHorizontalScroll: false,
      });
    }

    return results;
  }, [data, recentMatches]);

  const dataToRender = useMemo(() => {
    const unlockedMatches = sections
      .filter((s) => s.title !== 'locked-matches')
      .flatMap((s) => s.data);
    const lockedMatches =
      sections.find((s) => s.title === 'locked-matches')?.data ?? [];

    const actualNewIds = calculateActualNewIds(
      unlockedMatches.map((item) => item.otherUserProfile.userId)
    );

    viewProfile({
      payload: {
        other_user_ids: actualNewIds,
        flow_name: 'SY_MINI_VIEW',
      },
    });

    return { unlockedMatches, lockedMatches };
  }, [calculateActualNewIds, sections, viewProfile]);

  const calculateNextNMatches = useCallback(
    (index: number) => {
      const matchIds = sections.flatMap((section) =>
        section.data.map((item) => item.otherUserProfile.userId)
      );
      const nextNMatches = matchIds.slice(index);

      return nextNMatches;
    },
    [sections]
  );

  const addOrDeleteMatchesInSyGrid = useCallback(
    (matches: number[], action: 'add' | 'delete'): Set<number> => {
      const oldCacheData = queryClient.getQueryData<SchmoozedYouCacheData>(
        QueryKeyGenerator.SchmoozedYouCache()
      );
      if (!oldCacheData) return new Set();
      const updatedSet =
        action === 'add'
          ? new Set([...oldCacheData.currentSyGrid, ...matches])
          : new Set(
              [...oldCacheData.currentSyGrid].filter(
                (id) => !matches.includes(id)
              )
            );
      queryClient.setQueryData<SchmoozedYouCacheData>(
        QueryKeyGenerator.SchmoozedYouCache(),
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            currentSyGrid: updatedSet,
          };
        }
      );
      return updatedSet!;
    },
    [queryClient]
  );

  const calculateNextMatch = useCallback(
    (initialIndex: number, itemId: number): SyMiniViewProfile | null => {
      if (!syCacheData?.currentSyGrid || !data?.bucketedSyMatches) {
        return null;
      }

      let syGridSet = new Set(syCacheData.currentSyGrid);

      // Recalculate next matches only if the set size is smaller than 3
      if (syGridSet.size <= 3) {
        const indexToStart =
          dataToRender.unlockedMatches.length > initialIndex + 1
            ? initialIndex
            : 0;
        const nextMatches = calculateNextNMatches(indexToStart);
        if (nextMatches.length > 0) {
          syGridSet = addOrDeleteMatchesInSyGrid(nextMatches, 'add');
        }
      }

      // Remove the current item from the set
      syGridSet = addOrDeleteMatchesInSyGrid([itemId], 'delete');

      // Get the next item from the set
      const nextItem = syGridSet.values().next().value;

      // If there's no next item, return null
      if (!nextItem) {
        return null;
      }

      const allMatches = data.bucketedSyMatches.flatMap((item) => item.matches);
      const matchItem = allMatches.find(
        (item) => item.otherUserProfile.userId === nextItem
      );
      return matchItem ?? null;
    },
    [
      addOrDeleteMatchesInSyGrid,
      calculateNextNMatches,
      data,
      dataToRender.unlockedMatches.length,
      syCacheData,
    ]
  );

  getDataForUserIds(
    sections.flatMap((section) =>
      section.data.map((item) => item.otherUserProfile.userId)
    )
  );

  return {
    sections,
    totalMatchesCount: totalMatchesCount + recentMatches.length,
    matchList,
    dataToRender,
    calculateNextMatch,
    calculateNextNMatches,
  };
};

export default useCalculateSyGrid;
