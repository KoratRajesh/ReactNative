import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { postOfferTriggerLimits } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import { OfferLimitsData } from './useFetchOfferLimits';

type MemeDeleteApi = typeof postOfferTriggerLimits;
type ApiParams = Parameters<MemeDeleteApi>[0];
type ApiReturnType = ReturnType<MemeDeleteApi>;

type MutationArgs = Omit<ApiParams, 'authToken'> & {
  matchId: number;
};

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useOfferLimitMutation = ({ onError, onSuccess, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ offer_group_name }) => {
      return await postOfferTriggerLimits({
        authToken,
        offer_group_name,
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
        queryClient.setQueryData(
          QueryKeyGenerator.OfferLimits(),
          (prev: OfferLimitsData) => {
            const newSet = new Set(prev.idsRef);
            newSet.add(payload.matchId);

            return {
              ...prev,
              availableTriggerLimits: {
                ...prev.availableTriggerLimits,
                premiumOffers: prev.availableTriggerLimits.premiumOffers - 1,
              },
              idsRef: newSet,
            };
          }
        );
        onSuccess(data, payload, context);
      }
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useOfferLimitMutation;
