import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { StorageKeys, primitiveStorage } from '@storage';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { fetchAvailableItems, verifyPurchasePlaystore } from '@api';

import { useAuth } from '../auth';
import { useQueryClient } from '@providers';

type MemeDeleteApi = typeof verifyPurchasePlaystore;
type ApiParams = Parameters<MemeDeleteApi>[0];
type ApiReturnType = ReturnType<MemeDeleteApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

type FetchItemsApiResponse = Awaited<ReturnType<typeof fetchAvailableItems>>;

const useVerifyPurchasePlayStoreMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const queryClient = useQueryClient();

  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ payload }) => {
      const orderId = payload.order_details.order_id;
      z;
      if (orderId) {
        const savedOrderIds = primitiveStorage.getString(StorageKeys.OrderIds);
        if (savedOrderIds) {
          const savedOrderIdsArray = JSON.parse(savedOrderIds);
          if (savedOrderIdsArray.includes(orderId)) {
            return;
          }
        }
      }
      return await verifyPurchasePlaystore({
        authToken,
        payload,
      });
    },
    onError(error, variables, context) {
      queryClient.setQueryData(
        QueryKeyGenerator.AvailableItems(),
        (oldData: FetchItemsApiResponse) => {
          return oldData;
        }
      );
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data, payload, context) => {
      const orderId = payload.payload.order_details.order_id;
      if (orderId) {
        const savedOrderIds = primitiveStorage.getString(StorageKeys.OrderIds);
        if (savedOrderIds) {
          const savedOrderIdsArray = JSON.parse(savedOrderIds);
          if (savedOrderIdsArray.includes(orderId)) {
            return;
          }
          savedOrderIdsArray.push(orderId);
          primitiveStorage.set(
            StorageKeys.OrderIds,
            JSON.stringify(savedOrderIdsArray)
          );
        } else {
          primitiveStorage.set(StorageKeys.OrderIds, JSON.stringify([orderId]));
        }
      }
      if (data?.purchasedItemsDetails) {
        queryClient.setQueryData(QueryKeyGenerator.AvailableItems(), () => {
          return data?.purchasedItemsDetails;
        });
      }
      if (onSuccess && data) {
        onSuccess(data, payload, context);
      }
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

export default useVerifyPurchasePlayStoreMutation;
