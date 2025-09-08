import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { rematch } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import { AvailableItemsQueryData } from '@hooks/products';

type Remath = typeof rematch;
type ApiParams = Parameters<Remath>[0];
type ApiReturnType = ReturnType<Remath>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useRematchMutation = ({
  onSuccess,
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const rematchMutation = useMutation({
    mutationFn: async ({ chatRoomId }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const data = await rematch({
        authToken,
        chatRoomId,
      });
      return data;
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async (variables) => {
      if (onMutate) {
        onMutate(variables);
      }

      return true;
    },
    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
      queryClient.setQueryData(
        QueryKeyGenerator.AvailableItems(),
        (old: AvailableItemsQueryData) => {
          return {
            ...old,
            itemsAvailable: {
              ...old.itemsAvailable,
              rematch:
                data.updated_purchase_details?.items_available.rematch ??
                old.itemsAvailable?.rematch,
            },
          };
        }
      );
    },
    onError: (error, data, deletedMessages) => {
      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, data, deletedMessages);
      }
    },
    ...options,
  });

  return rematchMutation;
};

export default useRematchMutation;
