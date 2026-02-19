import { AIPromptCacheData, useAIPromptCache } from '../userDetails';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { getUserPromptFeedback } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';

type GetUserPromptFeedbackApi = typeof getUserPromptFeedback;
type ApiParams = Parameters<GetUserPromptFeedbackApi>[0];
type ApiReturnType = ReturnType<GetUserPromptFeedbackApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useAIPromptFeedback = ({
  onSuccess,
  onError,
  onMutate,
  ...options
}: Options) => {
  const { data: existingCache } = useAIPromptCache({
    select: (data) => data.cache,
  });
  const queryClient = useQueryClient();
  const handleInsertCache = (
    aiFeedback: string,
    response: string,
    prompt: string,
    answerType: 'feedback' | 'answer_suggestion'
  ) => {
    const cache = {
      aiFeedback,
      response,
      prompt,
      answerType,
    };

    try {
      queryClient.setQueryData<AIPromptCacheData>(
        QueryKeyGenerator.AIPromptCache(),
        (oldData) => {
          if (!oldData) return oldData;
          const cacheClone = [...oldData.cache];
          const promptCacheIndex = cacheClone.findIndex(
            (item) => item.prompt === prompt
          );
          if (promptCacheIndex !== -1) {
            cacheClone[promptCacheIndex] = cache;
          } else {
            cacheClone.push(cache);
          }
          return { cache: cacheClone };
        }
      );
    } catch (error) {
      console.warn(error);
    }
  };
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async (payload) => {
      const cachedItem = existingCache?.find(
        (item) =>
          item.prompt === payload.prompt && item.response === payload.response
      );

      if (cachedItem) {
        return {
          feedback: cachedItem.aiFeedback,
          answer_type: cachedItem.answerType,
        };
      }

      return await getUserPromptFeedback({ authToken, ...payload });
    },
    onMutate: (data) => {
      if (onMutate) {
        onMutate(data);
      }
    },
    onSuccess: (data, variables, context) => {
      handleInsertCache(
        data.feedback,
        variables.response,
        variables.prompt,
        data.answer_type
      );
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    ...options,
  });
  return mutation;
};

export default useAIPromptFeedback;
