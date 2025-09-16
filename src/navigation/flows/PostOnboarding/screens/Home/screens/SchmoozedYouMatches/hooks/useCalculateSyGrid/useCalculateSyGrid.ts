import {
  SchmoozedYouCacheData,
  useFetchInitData,
  useFetchSYFilters,
  useReactedMatchesCache,
  useSchmoozedYouCache,
  useSchmoozedYouMatchesV2,
  useUserDetailsQuery,
  useViewProfileMutation,
} from '@hooks';
import { useCallback, useMemo, useState } from 'react';

import { MatchProfile } from '@api/v3/matches/types';
import { MatchReaction } from '@types';
import { QueryKeyGenerator } from '@utils';
import { getGridMatches } from '../../utils';
import { useQueryClient } from '@providers';
const hasMatchId = (
  matchSet: Set<{ matchId: number; reaction: MatchReaction }>,
  targetMatchId: number
): boolean => {
  if (!matchSet) return false;
  return [...matchSet].some(({ matchId }) => matchId === targetMatchId);
};

const useCalculateSyGrid = () => {
  const { data } = useSchmoozedYouMatchesV2();
  const { data: initData } = useFetchInitData({});
  const schmoozedYouConfig = initData?.schmoozedYouConfig;
  const { data: userData } = useUserDetailsQuery({});
  const queryClient = useQueryClient();

  const MATCHES_PER_PAGE = useMemo(() => {
    if (!schmoozedYouConfig) return 12;

    return schmoozedYouConfig.totalSyMatchesPerPage;
  }, [schmoozedYouConfig]);

  const COMPLIMENT_SLOTS = useMemo(() => {
    if (!schmoozedYouConfig) return 4;

    return schmoozedYouConfig.complimentsSlotSize;
  }, [schmoozedYouConfig]);

  const [totalMatchesCount, setTotalMatchesCount] = useState(0);
  const { data: reactedMatchesCache } = useReactedMatchesCache({});
  const { data: syFilters } = useFetchSYFilters({});
  const { data: gender } = useUserDetailsQuery({
    select: (data) => data.gender,
  });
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
    const result: MatchProfile[] = [];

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

    const lockedMatches: MatchProfile[] = [];

    const gridSet = new Set(result.map((item) => item.otherUserProfile.userId));
    for (const item of data.bucketedSyMatches.flatMap((item) => item.matches)) {
      if (!gridSet.has(item.otherUserProfile.userId)) {
        lockedMatches.push(item);
      }
      if (lockedMatches.length === (userData?.gender === 'Male' ? 2 : 4)) {
        break;
      }
    }

    return { result, lockedMatches };
  }, [MATCHES_PER_PAGE, data, reactedMatchesCache, userData?.gender]);

  const dataToRender = useMemo(() => {
    const compliments: MatchProfile[] = [];
    const superliked: MatchProfile[] = [];
    const poke: MatchProfile[] = [];
    const others: MatchProfile[] = [];
    const lockedMatches: MatchProfile[] = [];
    // Classify the matchList into categories
    matchList.result.forEach((item) => {
      const isPokeMatch = !!item.matchUserActions.pokeNote;

      if (isPokeMatch) {
        poke.push(item);
      } else if (item.matchUserActions.compliments.length > 0) {
        compliments.push(item);
      } else if (item.matchUserActions.isSuperliked) {
        superliked.push(item);
      } else {
        others.push(item);
      }
    });

    lockedMatches.push(...matchList.lockedMatches);

    // Calculate how much space is left for the rest of the matches
    const totalItems =
      compliments.length +
      superliked.length +
      poke.length +
      recentMatches.length;
    const remainingSlots = MATCHES_PER_PAGE - totalItems;

    let finalList = [
      ...poke, // Add poke matches
      ...compliments.slice(0, COMPLIMENT_SLOTS), // Compliments with a cap
      ...superliked,
      ...recentMatches,
      ...others.slice(0, remainingSlots), // Fill remaining slots with others
    ];

    // If the final list is less than MATCHES_PER_PAGE, add more compliments
    if (finalList.length < MATCHES_PER_PAGE) {
      const remainingCompliments = compliments.slice(
        COMPLIMENT_SLOTS,
        COMPLIMENT_SLOTS + (MATCHES_PER_PAGE - finalList.length)
      );
      finalList = [...finalList, ...remainingCompliments];
    }

    const actualNewIds = calculateActualNewIds(
      finalList.map((item) => item.otherUserProfile.userId)
    );
    viewProfile({
      payload: {
        other_user_ids: actualNewIds,
        flow_name: 'SY_MINI_VIEW',
      },
    });

    return {
      unlockedMatches: finalList.slice(0, MATCHES_PER_PAGE),
      lockedMatches,
    };
  }, [
    COMPLIMENT_SLOTS,
    MATCHES_PER_PAGE,
    calculateActualNewIds,
    matchList.lockedMatches,
    matchList.result,
    recentMatches,
    viewProfile,
  ]);

  const calculateGrid = useCallback(() => {
    // Recreate the compliments, poke, and others arrays based on dataToRender
    const compliments: MatchProfile[] = [];
    const poke: MatchProfile[] = [];
    const others: MatchProfile[] = [];
    const lockedMatches: MatchProfile[] = [];

    dataToRender.unlockedMatches.forEach((item) => {
      if (item.matchUserActions.compliments.length > 0) {
        compliments.push(item);
      } else if (item.matchUserActions.pokeNote) {
        poke.push(item);
      } else {
        others.push(item);
      }
    });

    lockedMatches.push(...dataToRender.lockedMatches);

    const results: {
      title: string;
      data: MatchProfile[];
      startIndex: number;
    }[] = [];
    let startIndex = 0;
    if (poke.length > 0) {
      results.push({
        title: 'Poked you',
        data: poke,
        startIndex,
      });
      startIndex += poke.length;
    }
    if (compliments.length > 0) {
      results.push({
        title: 'Complimented you',
        data: compliments,
        startIndex,
      });
      startIndex += compliments.length;
    }

    if (others.length > 0) {
      results.push({
        title: 'Liked you',
        data: others,
        startIndex,
      });
    }

    if (lockedMatches.length > 0) {
      results.push({
        title: 'locked-matches',
        data: lockedMatches,
        startIndex,
      });
    }

    return results;
  }, [dataToRender.lockedMatches, dataToRender.unlockedMatches]);

  const sections = useMemo(() => {
    const grid = calculateGrid();
    return grid;
  }, [calculateGrid]);

  const showVerificationFilter = useMemo(() => {
    if (!data || !syFilters) return false;
    const sufficientMatches = gender === 'Female' ? 8 : 12;
    const hasSufficientMatches =
      totalMatchesCount + recentMatches.length >= sufficientMatches;
    const hasSufficientVerifiedLikes = data?.totalVerifiedProfiles >= 1;

    return (
      (hasSufficientMatches && hasSufficientVerifiedLikes) ||
      syFilters.onlyVerifiedProfiles
    );
  }, [data, gender, recentMatches.length, syFilters, totalMatchesCount]);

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
    (initialIndex: number, itemId: number): MatchProfile | null => {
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

  return {
    sections,
    totalMatchesCount: totalMatchesCount + recentMatches.length,
    matchList,
    dataToRender,
    showVerificationFilter,
    calculateNextMatch,
    calculateNextNMatches,
  };
};

export default useCalculateSyGrid;
