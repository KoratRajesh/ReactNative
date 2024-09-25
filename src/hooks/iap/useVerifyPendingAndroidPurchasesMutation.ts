import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
// verifyPendingPurchases
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { fetchAvailableItems, verifyPendingPurchasesAndroid } from '@api';

import { useAuth } from '../auth';
import { useQueryClient } from '@providers';

type MemeDeleteApi = typeof verifyPendingPurchasesAndroid;
type ApiParams = Parameters<MemeDeleteApi>[0];
type ApiReturnType = ReturnType<MemeDeleteApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
type FetchItemsApiResponse = Awaited<ReturnType<typeof fetchAvailableItems>>;

const useVerifyPendingAndroidPurchasesMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ pending_purchases }) => {
      return await verifyPendingPurchasesAndroid({
        authToken,

        pending_purchases,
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
        return data.data.purchasedItemsDetails;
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

export default useVerifyPendingAndroidPurchasesMutation;
