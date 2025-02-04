import { Logger, retryCondition, retryDelayCondition } from '@utils';

import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { getUserPromptFeedback } from '@api';
import { useAuth } from '../auth';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import Toast from 'react-native-toast-message';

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
  const handleInsertCache = (
    aiFeedback: string,
    response: string,
    prompt: string
  ) => {
    const cache = {
      aiFeedback,
      response,
      prompt,
    };
    const existingCache =
      primitiveStorage.getString(MetaInfoStorageKeys.PromptFeedbackCache) ??
      '[]';
    try {
      const parsedCache = JSON.parse(existingCache);
      const cacheClone = [...parsedCache];
      const promptCacheIndex = cacheClone.findIndex(
        (item) => item.prompt === prompt
      );
      if (promptCacheIndex !== -1) {
        cacheClone[promptCacheIndex] = cache;
      } else {
        cacheClone.push(cache);
      }
      primitiveStorage.set(
        MetaInfoStorageKeys.PromptFeedbackCache,
        JSON.stringify(cacheClone)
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
      const existingCache =
        primitiveStorage.getString(MetaInfoStorageKeys.PromptFeedbackCache) ??
        '[]';
      const parsedCache: {
        prompt: string;
        response: string;
        aiFeedback: string;
      }[] = JSON.parse(existingCache);

      const cachedItem = parsedCache.find(
        (item) =>
          item.prompt === payload.prompt && item.response === payload.response
      );

      if (cachedItem) {
        Toast.show({
          type: 'infoToast',
          props: { text1: 'Using cached feedback' },
          position: 'top',
        });
        return { feedback: cachedItem.aiFeedback };
      }

      return await getUserPromptFeedback({ authToken, ...payload });
    },
    onMutate: (data) => {
      if (onMutate) {
        onMutate(data);
      }
    },
    onSuccess: (data, variables, context) => {
      handleInsertCache(data.feedback, variables.response, variables.prompt);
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
