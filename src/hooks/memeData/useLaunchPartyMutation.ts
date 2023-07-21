import { registerLaunchPartyInterest } from '@api';
import { useAuth } from '@hooks/auth';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Logger } from '@utils';

type LaunchPartyAPI = typeof registerLaunchPartyInterest;
type ApiParams = Parameters<LaunchPartyAPI>[0];
type ApiReturnType = ReturnType<LaunchPartyAPI>;

interface MutationArgs {
  hasInvitedFriends: ApiParams['hasInvitedFriends'];
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useLaunchPartyMutation = ({ onError, ...options }: Options) => {
  const token = useAuth((auth) => auth.token);
  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ hasInvitedFriends }) => {
      return registerLaunchPartyInterest({
        authToken: token,
        hasInvitedFriends,
      });
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      console.log('launch party fail', error);
      Logger.error({ error: error as Error });
    },
    onSuccess: (data) => {
      console.log(data);
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useLaunchPartyMutation;
