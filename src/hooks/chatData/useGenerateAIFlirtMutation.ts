import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { generatePickupLine } from '@api';
import { useAuth } from '../auth';

type GeneratePickupLine = typeof generatePickupLine;
type ApiParams = Parameters<GeneratePickupLine>[0];
type ApiReturnType = ReturnType<GeneratePickupLine>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<
    Awaited<ApiReturnType>,
    unknown,
    MutationArgs,
    ApiReturnType
  >,
  'mutationFn'
>;

const useGenerateAIFlirtMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);

  const chatMessageMutation = useMutation({
    mutationFn: async ({
      chatroomId,
      isRetry,
      otherUserId,
      pickupLineTone,
      sessionId,
      retryCount,
      variant,
    }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await generatePickupLine({
        authToken,
        chatroomId,
        isRetry,
        otherUserId,
        pickupLineTone,
        retryCount,
        sessionId,
        variant,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async (variables) => {
      if (onMutate) onMutate(variables);
    },
    onError: async (
      error,
      {
        chatroomId,
        isRetry,
        otherUserId,
        pickupLineTone,
        sessionId,
        retryCount,
        variant,
      }
    ) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(
          error,
          {
            chatroomId,
            isRetry,
            otherUserId,
            pickupLineTone,
            sessionId,
            retryCount,
            variant,
          },
          undefined
        );
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useGenerateAIFlirtMutation;
