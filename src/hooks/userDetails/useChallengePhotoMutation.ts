import { challengeProfilePhoto } from '@api';
import { useAuth } from '@hooks/auth';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Logger } from '@utils';

type PoseVerification = typeof challengeProfilePhoto;
type ApiReturnType = ReturnType<PoseVerification>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, Record<string, never>>,
  'mutationFn'
>;
const useChallengePhotoMutation = ({ onError, ...options }: Options) => {
  const token = useAuth((auth) => auth.token);
  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async () => {
      return challengeProfilePhoto({
        authToken: token,
      });
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useChallengePhotoMutation;
