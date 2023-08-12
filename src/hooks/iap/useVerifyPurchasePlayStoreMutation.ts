import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { verifyPurchasePlaystore } from '@api';
import { Logger } from '@utils';
import { useAuth } from '@hooks';

type MemeDeleteApi = typeof verifyPurchasePlaystore;
type ApiParams = Parameters<MemeDeleteApi>[0];
type ApiReturnType = ReturnType<MemeDeleteApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useVerifyPurchasePlayStoreMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ abortSignal, payload }) => {
      return await verifyPurchasePlaystore({
        authToken,
        abortSignal,
        payload,
      });
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data, payload, context) => {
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

export default useVerifyPurchasePlayStoreMutation;
