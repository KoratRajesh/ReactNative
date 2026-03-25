import { useMemo } from 'react';

import { useAIPromptCache, useUserDetailsQuery } from '@hooks/userDetails';

import useAiProfileFeatureStatus from './useAiProfileFeatureStatus';

const useAiProfileVisibilityBits = () => {
  const { aiProfileAssistantAvailable, isAiProfileLifetime } =
    useAiProfileFeatureStatus();

  const { data: userMedia = [] } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      showBadPhotoBlocker: data.showBadPhotoBlocker,
    }),
  });

  const { data: aiCache } = useAIPromptCache();
  const { data: prompts = [] } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });

  const isRejectedFlow = useMemo(() => {
    return (
      userData?.showBadPhotoBlocker ||
      ['REJECTED', 'NO_HUMAN_FACE', 'PARTIAL_HUMAN_FACE'].includes(
        userMedia[0]?.humanFaceReviewState
      )
    );
  }, [userData?.showBadPhotoBlocker, userMedia]);

  const isAnyPromptEligibleForAiTag = useMemo(() => {
    if (!aiCache?.cache?.length || !prompts?.length) return false;
    return prompts.some((prompt) => {
      if (prompt.is_external) return false;
      const isSuperbAnswer = aiCache.cache.some(
        (item) => item.prompt === prompt.prompt && !prompt.is_external
      );
      return !isSuperbAnswer;
    });
  }, [aiCache?.cache, prompts]);

  const isAiForProfileVisible =
    !isAiProfileLifetime && aiProfileAssistantAvailable;
  const isAiTagOnPromptVisible =
    prompts.length < 2 || isAnyPromptEligibleForAiTag;
  const isAiTagOnPhotosVisible = aiProfileAssistantAvailable && !isRejectedFlow;

  return {
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
    isRejectedFlow,
  };
};

export default useAiProfileVisibilityBits;
