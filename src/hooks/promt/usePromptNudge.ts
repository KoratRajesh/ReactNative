import { useUserDetailsQuery } from '@hooks';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback, useMemo } from 'react';
import { UsePromptNudgeProps, UserProfile } from './types';

const MAX_MATCH_PROMPT_NUDGE_PER_DAY = 4;
const getToday = () => new Date().toISOString().split('T')[0]; // Today's date in YYYY-MM-DD format

export const usePromptNudge = ({ beforeMatch }: UsePromptNudgeProps) => {
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      prompts: data.bioPromptResponses,
      gender: data.gender,
    }),
  });

  const isProfileEligible = useCallback((profile: UserProfile) => {
    return (
      profile.profileCompletionPercentage >= 70 &&
      profile.bioPromptResponses.some((prompt) => prompt.response.length >= 20)
    );
  }, []);

  const userNeedsNudge = useCallback((myPrompts: { response: string }[]) => {
    if (myPrompts.length === 0) return true;
    if (myPrompts.length === 1 && myPrompts[0].response.length < 20)
      return true;
    return false;
  }, []);

  const shouldStopNudge = useCallback((myPrompts: { response: string }[]) => {
    return (
      myPrompts.length >= 2 ||
      myPrompts.some((prompt) => prompt.response.length > 20)
    );
  }, []);

  const canShowNudge = useCallback(() => {
    const storageKey = MetaInfoStorageKeys.MatchRecPromtNudge;
    const nudgeDataString =
      primitiveStorage.getString(storageKey) || '{"date": "", "count": 0}';
    const nudgeData = JSON.parse(nudgeDataString);
    const today = getToday();

    if (nudgeData.date !== today) {
      nudgeData.date = today;
      nudgeData.count = 0;
    }
    if (nudgeData.count >= MAX_MATCH_PROMPT_NUDGE_PER_DAY) {
      return false;
    }

    nudgeData.count += 1;
    primitiveStorage.set(storageKey, JSON.stringify(nudgeData));
    return true;
  }, []);

  const getDynamicMessage = useCallback(
    (userName?: string) => {
      const copies = {
        Male: {
          before: [
            {
              message: `${userName} likes profiles with prompts. Add your prompt to impress them.`,
              highlightedWords: ['Add your prompt'],
            },
            {
              message: `Your next match might want more. Add a prompt now to get noticed!`,
              highlightedWords: ['Add a prompt'],
            },
          ],
          after: [
            {
              message: `Add a prompt now so you don't get ghosted`,
              highlightedWords: ['Add a prompt'],
            },
          ],
        },
        Female: {
          before: [
            {
              message: `Get more than just a "Hi". Add prompts so the first move gets easier.`,
              highlightedWords: ['Add prompts'],
            },
            {
              message: `Get better compliments from your next matches. Add a witty prompt!`,
              highlightedWords: ['Add a witty prompt!'],
            },
          ],
          after: [
            {
              message: `Add a prompt now to get messages beyond "What's up?"`,
              highlightedWords: ['Add a prompt'],
            },
          ],
        },
        'Non-Binary': {
          before: [
            {
              message: `Get more than just a "Hi". Add prompts so the first move gets easier.`,
              highlightedWords: ['Add prompts'],
            },
            {
              message: `Get better compliments from your next matches. Add a witty prompt!`,
              highlightedWords: ['Add a witty prompt!'],
            },
          ],
          after: [
            {
              message: `Add a prompt now to get messages beyond "What's up?"`,
              highlightedWords: ['Add a prompt'],
            },
          ],
        },
      };

      const genderCopies = copies[userData?.gender ?? 'Male'];
      if (beforeMatch) {
        const storageKey = MetaInfoStorageKeys.MatchRecPromtNudge;
        const nudgeDataString =
          primitiveStorage.getString(storageKey) || '{"date": "", "count": 0}';
        const nudgeData = JSON.parse(nudgeDataString);
        const count = nudgeData.count || 0;

        const messageIndex =
          count % genderCopies[beforeMatch ? 'before' : 'after'].length;
        return genderCopies[beforeMatch ? 'before' : 'after'][messageIndex];
      } else {
        return genderCopies[beforeMatch ? 'before' : 'after'][0];
      }
    },
    [userData?.gender, beforeMatch]
  );

  const shouldShowPromptNudge = useCallback(
    (otherUserProfile: UserProfile) => {
      const profileEligible = isProfileEligible(otherUserProfile);
      const needsNudge = userNeedsNudge(userData?.prompts ?? []);
      const stopNudge = shouldStopNudge(userData?.prompts ?? []);
      const showBeforeMatch =
        beforeMatch &&
        needsNudge &&
        !stopNudge &&
        profileEligible &&
        canShowNudge();
      const showAfterMatch =
        !beforeMatch && needsNudge && !stopNudge && profileEligible;

      return beforeMatch ? showBeforeMatch : showAfterMatch;
    },
    [
      isProfileEligible,
      userNeedsNudge,
      userData?.prompts,
      shouldStopNudge,
      beforeMatch,
      canShowNudge,
    ]
  );

  return useMemo(
    () => ({
      shouldShowPromptNudge,
      getDynamicMessage,
    }),
    [shouldShowPromptNudge, getDynamicMessage]
  );
};

export default usePromptNudge;
