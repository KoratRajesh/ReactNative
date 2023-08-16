import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { fetchAvailableItems, verifyPurchaseAppstore } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { useAuth } from '@hooks';
import { useQueryClient } from '@providers';

type MemeDeleteApi = typeof verifyPurchaseAppstore;
type ApiParams = Parameters<MemeDeleteApi>[0];
type ApiReturnType = ReturnType<MemeDeleteApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

type FetchItemsApiResponse = Awaited<ReturnType<typeof fetchAvailableItems>>;

const useVerifyPurchaseAppStoreMutation = ({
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
    mutationFn: async ({ abortSignal, payload }) => {
      return await verifyPurchaseAppstore({
        authToken,
        abortSignal,
        payload,
      });
    },
    onError(error, variables, context) {
      queryClient.setQueryData(
        QueryKeyGenerator.MatchUsers(),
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
      queryClient.setQueryData(
        QueryKeyGenerator.MatchUsers(),
        (oldData: FetchItemsApiResponse) => {
          return {
            ...oldData,
            purchasedItemsDetails: data.data.purchasedItemsDetails,
          };
        }
      );
      if (onSuccess) {
        onSuccess(data, payload, context);
      }
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useVerifyPurchaseAppStoreMutation;
