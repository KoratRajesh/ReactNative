import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { Logger, retryCondition, retryDelayCondition } from '@utils';

import { getMatchCities } from '@api';
import { useAuth } from '../auth';

type Api = typeof getMatchCities;
type ApiReturnType = ReturnType<Api>;
interface MutationArgs {}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useSearchMatchCitiesMutation = ({
  onError,
  onSuccess,
  onMutate,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);

  if (!authToken) {
    throw Error('not auth');
  }

  const mutation = useMutation({
    mutationFn: async (searchTerm: string) => {
      return await getMatchCities(searchTerm);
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

export default useSearchMatchCitiesMutation;
