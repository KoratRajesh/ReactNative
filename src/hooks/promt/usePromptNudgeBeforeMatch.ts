import { useUserDetailsQuery } from '@hooks';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback, useMemo } from 'react';

const MAX_MATCH_PROMPT_NUDGE_PER_DAY = 4;
const getToday = () => new Date().toISOString().split('T')[0]; // Today's date in YYYY-MM-DD format

export interface UserProfile {
  profileCompletionPercentage: number;
  bioPromptResponses: { response: string }[];
}

export interface UsePromptNudgeBeforeMatchProps {
  shouldShowPromptNudge: (otherUserProfile: UserProfile) => boolean;
  getDynamicMessage: (name: string) => DynamicMessage;
}

export interface DynamicMessage {
  message: string;
  highlightedWords: string[];
}

export const usePromptNudgeBeforeMatch = () => {
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      prompts: data.bioPromptResponses,
      gender: data.gender,
      name: data.firstName,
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
    (userName: string) => {
      const storageKey = MetaInfoStorageKeys.MatchRecPromtNudge;
      const nudgeDataString =
        primitiveStorage.getString(storageKey) || '{"date": "", "count": 0}';
      const nudgeData = JSON.parse(nudgeDataString);
      const count = nudgeData.count || 0;

      const copies = {
        Male: [
          {
            message: `${userName} likes profiles with prompts. Add your prompt to impress them.`,
            highlightedWords: ['Add your prompt'],
          },
          {
            message: `Your next match might want more. Add a prompt now to get noticed!`,
            highlightedWords: ['Add a prompt'],
          },
        ],
        Female: [
          {
            message: `Get more than just a "Hi". Add prompts so the first move gets easier.`,
            highlightedWords: ['Add prompts'],
          },
          {
            message: `Get better compliments from your next matches. Add a witty prompt!`,
            highlightedWords: ['Add a witty prompt!'],
          },
        ],
        'Non-Binary': [
          {
            message: `Get more than just a "Hi". Add prompts so the first move gets easier.`,
            highlightedWords: ['Add prompts'],
          },
          {
            message: `Get better compliments from your next matches. Add a witty prompt!`,
            highlightedWords: ['Add a witty prompt!'],
          },
        ],
      };

      const genderCopies = copies[userData?.gender ?? 'Male'];
      const messageIndex = count % genderCopies.length;
      return genderCopies[messageIndex];
    },
    [userData?.gender]
  );

  const shouldShowPromptNudge = useCallback(
    (otherUserProfile: UserProfile) => {
      const profileEligible = isProfileEligible(otherUserProfile);
      const needsNudge = userNeedsNudge(userData?.prompts ?? []);
      const stopNudge = shouldStopNudge(userData?.prompts ?? []);
      return needsNudge && !stopNudge && profileEligible && canShowNudge();
    },
    [
      isProfileEligible,
      userNeedsNudge,
      userData?.prompts,
      shouldStopNudge,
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

export default usePromptNudgeBeforeMatch;
