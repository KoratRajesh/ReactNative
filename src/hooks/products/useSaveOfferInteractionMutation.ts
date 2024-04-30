import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { saveOfferInteraction } from '@api';
import { Logger } from '@utils';
import { useAuth } from '../auth';

type OfferInteractApi = typeof saveOfferInteraction;
type ApiParams = Parameters<OfferInteractApi>[0];
type ApiReturnType = ReturnType<OfferInteractApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useSaveOfferInteractionMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ action, flow, product_details }) => {
      return await saveOfferInteraction({
        authToken,
        action,
        flow,
        product_details,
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

export default useSaveOfferInteractionMutation;
