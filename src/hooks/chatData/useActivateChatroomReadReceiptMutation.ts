import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth } from '../auth';

import { activateReadReceipt, ActivateReadReceiptRawResponse } from '@api';

import { Logger, QueryKeyGenerator } from '@utils';
import { useQueryClient } from '@providers';
import { AvailableItemsQueryData } from '@hooks';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onMutate: async () => {
      return true;
    },
    onSuccess: (data: ActivateReadReceiptRawResponse) => {
      console.log(data);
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
