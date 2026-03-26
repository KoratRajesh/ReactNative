import { useMemo } from 'react';

import { useAIPromptCache, useUserDetailsQuery } from '@hooks/userDetails';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import useAiProfileFeatureStatus from './useAiProfileFeatureStatus';

const useAiProfileVisibilityBits = () => {
  const { aiProfileAssistantAvailable } = useAiProfileFeatureStatus();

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

  const usePromptAi =
    primitiveStorage.getBoolean(MetaInfoStorageKeys.UsedMakeItBetterPrompt) ??
    false;
  const useAiPhotoPicker =
    primitiveStorage.getBoolean(MetaInfoStorageKeys.UsedAiPhotoPicker) ?? false;
  const showAIPhotoPicker =
    aiProfileAssistantAvailable && userMedia.length < 6 && !useAiPhotoPicker;
  const isAiForProfileVisible = !usePromptAi || showAIPhotoPicker;
  const isAiTagOnPromptVisible =
    prompts.length < 2 || isAnyPromptEligibleForAiTag;

  return {
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible: showAIPhotoPicker,
    isRejectedFlow,
  };
};

export default useAiProfileVisibilityBits;
