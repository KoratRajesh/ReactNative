import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { registerCityInterest } from '@api';
import { useAuth } from '@hooks/auth';

type LaunchPartyAPI = typeof registerCityInterest;
type ApiParams = Parameters<LaunchPartyAPI>[0];
type ApiReturnType = ReturnType<LaunchPartyAPI>;

interface MutationArgs {
  hasInvitedFriends: ApiParams['hasInvitedFriends'];
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useCityInterestsMutation = ({ onError, ...options }: Options) => {
  const token = useAuth((auth) => auth.token);
  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ hasInvitedFriends }) => {
      return registerCityInterest({
        authToken: token,
        hasInvitedFriends,
      });
    },
    onError(error, variables, context) {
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

export default useCityInterestsMutation;
