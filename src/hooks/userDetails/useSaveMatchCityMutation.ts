import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { Logger, retryCondition, retryDelayCondition } from '@utils';

import { saveMatchCity } from '@api';
import { SaveMatchCityPayloadRaw } from '@api/v2/users/search/types';

type Api = typeof saveMatchCity;
type ApiReturnType = ReturnType<Api>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, SaveMatchCityPayloadRaw>,
  'mutationFn'
>;
const useSaveMatchCityMutation = ({
  onError,
  onSuccess,
  onMutate,
  ...options
}: Options) => {
  const mutation = useMutation({
    mutationFn: async (payload: SaveMatchCityPayloadRaw) => {
      return await saveMatchCity(payload);
    },
    onMutate: (data) => {
      if (onMutate) {
        onMutate(data);
      }
    },
    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
    },
    onError(error: Error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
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

export default useSaveMatchCityMutation;
