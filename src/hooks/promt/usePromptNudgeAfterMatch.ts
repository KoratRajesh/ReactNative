import { useUserDetailsQuery } from '@hooks';
import { useCallback, useMemo } from 'react';

export const usePromptNudgeAfterMatch = () => {
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      prompts: data.bioPromptResponses,
      gender: data.gender,
    }),
  });

  const isProfileEligible = useCallback((profile) => {
    return (
      profile.profileCompletionPercentage >= 70 &&
      profile.bioPromptResponses.some((prompt) => prompt.response.length >= 20)
    );
  }, []);

  const userNeedsNudge = useCallback((myPrompts) => {
    if (myPrompts.length === 0) return true;
    if (myPrompts.length === 1 && myPrompts[0].response.length < 20)
      return true;
    return false;
  }, []);

  const shouldStopNudge = useCallback((myPrompts) => {
    return (
      myPrompts.length >= 2 ||
      myPrompts.some((prompt) => prompt.response.length > 20)
    );
  }, []);

  const getDynamicMessage = useCallback(() => {
    const copies = {
      Male: [
        {
          message: `Add a prompt now so you don't get ghosted`,
          highlightedWords: ['Add a prompt'],
        },
      ],
      Female: [
        {
          message: `Add a prompt now to get messages beyond "What's up?"`,
          highlightedWords: ['Add a prompt'],
        },
      ],
    };

    const genderCopies = copies[userData?.gender ?? 'Male'];
    return genderCopies[0];
  }, [userData?.gender]);

  const shouldShowPromptNudge = useCallback(
    (otherUserProfile) => {
      const profileEligible = isProfileEligible(otherUserProfile);
      const needsNudge = userNeedsNudge(userData?.prompts);
      const stopNudge = shouldStopNudge(userData?.prompts);
      const shouldShow = needsNudge && !stopNudge && profileEligible;
      return shouldShow;
    },
    [isProfileEligible, userNeedsNudge, userData?.prompts, shouldStopNudge]
  );

  return useMemo(
    () => ({
      shouldShowPromptNudge,
      getDynamicMessage,
    }),
    [shouldShowPromptNudge, getDynamicMessage]
  );
};

export default usePromptNudgeAfterMatch;
