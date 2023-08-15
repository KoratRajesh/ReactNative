// FinishTransactionResponse
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { cancelSubscription } from '@api';
import { Logger } from '@utils';
import { useAuth } from '@hooks';

type MemeDeleteApi = typeof cancelSubscription;
type ApiParams = Parameters<MemeDeleteApi>[0];
type ApiReturnType = ReturnType<MemeDeleteApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useCancelSubscriptionMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ abortSignal, cancel_reason, entitlement_id }) => {
      return await cancelSubscription({
        authToken,
        abortSignal,
        cancel_reason,
        entitlement_id,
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

export default useCancelSubscriptionMutation;
