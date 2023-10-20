import { postPoseChallengePhoto } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { UserProfile } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';

type PoseVerification = typeof postPoseChallengePhoto;
type ApiParams = Parameters<PoseVerification>[0];
type ApiReturnType = ReturnType<PoseVerification>;

interface MutationArgs {
  url: ApiParams['userImage'];
  publicId: ApiParams['publicId'];
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useVerificationPoseMutation = ({ onError, ...options }: Options) => {
  const token = useAuth((auth) => auth.token);
  const client = useQueryClient();
  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ url, publicId }) => {
      return await postPoseChallengePhoto({
        authToken: token,
        userImage: url,
        publicId: publicId,
      });
    },
    onSuccess(data) {
      client.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (profile: UserProfile) => {
          return {
            ...profile,
            verificationState: data.data.profile_verification_state,
            poseChallengeLog: {
              poseChallengeState:
                data.data.pose_challenge_log.pose_challenge_state,
              url: data.data.pose_challenge_log.url,
            },
          };
        }
      );
      return data;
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

export default useVerificationPoseMutation;
