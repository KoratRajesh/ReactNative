import { ActivateReadReceiptRawResponse, activateReadReceipt } from '@api';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { AvailableItemsQueryData } from '@hooks';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';

type ActivateReadReceiptAPI = typeof activateReadReceipt;
type ApiParams = Parameters<ActivateReadReceiptAPI>[0];
type ApiReturnType = ReturnType<ActivateReadReceiptAPI>;

type MutationArgs = Omit<ApiParams, 'abortSignal' | 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs, boolean>,
  'mutationFn'
>;

const useActivateChatroomReadReceiptMutation = ({
  onError,

  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const client = useQueryClient();
  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatroomId }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const response = await activateReadReceipt({
        chatroomId,
        authToken,
      });
      return response;
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onMutate: async () => {
      return true;
    },
    onSuccess: (data: ActivateReadReceiptRawResponse) => {
      const readReceiptAvailable =
        data.data.updated_purchase_details.items_available.read_receipt;

      client.setQueryData(
        QueryKeyGenerator.AvailableItems(),
        (data: AvailableItemsQueryData) => {
          return {
            ...data,
            itemsAvailable: {
              ...data.itemsAvailable,
              readReceipt: readReceiptAvailable,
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

  return chatMessageMutation;
};

export default useActivateChatroomReadReceiptMutation;
