import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { AvailableItemsQueryData } from '@hooks/products';
import { rechargeMessageLimit } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';

type RechargeMessageLimit = typeof rechargeMessageLimit;
type ApiParams = Parameters<RechargeMessageLimit>[0];
type ApiReturnType = ReturnType<RechargeMessageLimit>;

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
  const queryClient = useQueryClient();
  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatroomId, botType }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return await rechargeMessageLimit({
        botType,
        chatroomId,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async (variables) => {
      queryClient.setQueryData(
        QueryKeyGenerator.AvailableItems(),
        (old: AvailableItemsQueryData) => {
          return {
            ...old,
            itemsAvailable: {
              ...old.itemsAvailable,
              aiMessage: 0,
            },
          };
        }
      );
      if (onMutate) onMutate(variables);
    },
    onError: async (error, { chatroomId, botType }) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, { chatroomId, botType }, undefined);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useGenerateAIFlirtMutation;
