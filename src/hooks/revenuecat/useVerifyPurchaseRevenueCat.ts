import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { fetchAvailableItems } from '@api';

import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import { verifyPurchaseRevenueCat } from '@api/v1/revenueCat/revenueCat';

type RevenueCatApi = typeof verifyPurchaseRevenueCat;
type ApiParams = Parameters<RevenueCatApi>[0];
type ApiReturnType = ReturnType<RevenueCatApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

type FetchItemsApiResponse = Awaited<ReturnType<typeof fetchAvailableItems>>;

const useVerifyPurchaseRevenueCat = ({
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
      console.log('--payload', payload);
      return await verifyPurchaseRevenueCat({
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
      queryClient.setQueryData(QueryKeyGenerator.AvailableItems(), () => {
        return data.purchasedItemsDetails;
      });
      if (onSuccess) {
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

export default useVerifyPurchaseRevenueCat;
