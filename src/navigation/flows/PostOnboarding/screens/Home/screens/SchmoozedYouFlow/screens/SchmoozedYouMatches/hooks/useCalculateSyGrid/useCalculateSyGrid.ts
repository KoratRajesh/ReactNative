import { MatchProfile } from '@api/v3/matches/types';
import {
  useFetchSYFilters,
  useReactedMatchesCache,
  useSchmoozedYouCache,
  useSchmoozedYouMatchesV2,
  useUserDetailsQuery,
  useViewProfileMutation,
} from '@hooks';
import { useCallback, useMemo, useState } from 'react';
import { getGridMatches } from '../../utils';
import { MatchReaction } from '@types';

const MATCHES_PER_PAGE = 12;
const COMPLIMENT_SLOTS = 4;

const hasMatchId = (
  matchSet: Set<{ matchId: number; reaction: MatchReaction }>,
  targetMatchId: number
): boolean => {
  if (!matchSet) return false;
  return [...matchSet].some(({ matchId }) => matchId === targetMatchId);
};

const useCalculateSyGrid = () => {
  const { data } = useSchmoozedYouMatchesV2();

  const [totalMatchesCount, setTotalMatchesCount] = useState(0);
  const { data: reactedMatchesCache } = useReactedMatchesCache({});
  const { data: syFilters } = useFetchSYFilters();
  const { data: gender } = useUserDetailsQuery({
    select: (data) => data.gender,
  });
  const { data: syCacheData } = useSchmoozedYouCache({
    select: (data) => ({
      recentMatches: data.recentMatches,
    }),
  });
  const { mutate: viewProfile, calculateActualNewIds } = useViewProfileMutation(
    {}
  );

  const recentMatches = useMemo(() => {
    if (!syCacheData?.recentMatches) return [];
    return syCacheData.recentMatches;
  }, [syCacheData?.recentMatches]);

  const matchList = useMemo(() => {
    if (!data) return [];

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

    return result;
  }, [data, reactedMatchesCache]);

  const dataToRender = useMemo(() => {
    const compliments: MatchProfile[] = [];
    const superliked: MatchProfile[] = [];
    const others: MatchProfile[] = [];

    // Classify the matchList into categories
    matchList.forEach((item) => {
      if (item.matchUserActions.compliments.length > 0) {
        compliments.push(item);
      } else if (item.matchUserActions.isSuperliked) {
        superliked.push(item);
      } else {
        others.push(item);
      }
    });

    // Calculate how much space is left for the rest of the matches
    const totalItems =
      compliments.length + superliked.length + recentMatches.length;
    const remainingSlots = MATCHES_PER_PAGE - totalItems;

    let finalList = [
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

    return finalList.slice(0, MATCHES_PER_PAGE);
  }, [calculateActualNewIds, matchList, recentMatches, viewProfile]);

  const sections = useMemo(() => {
    // Recreate the compliments and others arrays based on dataToRender
    const compliments: MatchProfile[] = [];
    const others: MatchProfile[] = [];

    dataToRender.forEach((item) => {
      if (item.matchUserActions.compliments.length > 0) {
        compliments.push(item);
      } else {
        others.push(item);
      }
    });

    const results: {
      title: string;
      data: MatchProfile[];
      startIndex: number;
    }[] = [];
    let startIndex = 0;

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

    return results;
  }, [dataToRender]);

  const showVerificationFilter = useMemo(() => {
    if (!data || !syFilters) return false;
    const sufficientMatches = gender === 'Female' ? 12 : 8;
    const hasSufficientMatches = totalMatchesCount >= sufficientMatches;
    const hasSufficientVerifiedLikes = data?.totalVerifiedProfiles >= 1;

    return (
      (hasSufficientMatches && hasSufficientVerifiedLikes) ||
      syFilters.onlyVerifiedProfiles
    );
  }, [data, gender, syFilters, totalMatchesCount]);

  // For calculating the next match in the list after snoozing someone
  // if null is returned, it means that the user has no more matches to show and we will navigate back to the previous screen
  const calculateNextMatch = useCallback(
    (indexOfMatch: number) => {
      const flattenedMatches = sections.flatMap((section) => section.data);

      if (flattenedMatches.length === 0) {
        return null;
      }

      if (indexOfMatch >= flattenedMatches.length) {
        return flattenedMatches[0];
      }
      return flattenedMatches[indexOfMatch + 1];
    },
    [sections]
  );

  return {
    sections,
    totalMatchesCount,
    matchList,
    dataToRender,
    showVerificationFilter,
    calculateNextMatch,
  };
};

export default useCalculateSyGrid;
