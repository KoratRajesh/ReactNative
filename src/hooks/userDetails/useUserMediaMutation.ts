import { uploadUserMedia } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { UserProfile } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';

type PoseVerification = typeof uploadUserMedia;
type ApiParams = Parameters<PoseVerification>[0];
type ApiReturnType = ReturnType<PoseVerification>;

interface MutationArgs {
  userMedia: ApiParams['userMedia'];
  isOnboarding: boolean;
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useUserMediaMutation = ({ onError, ...options }: Options) => {
  const token = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ userMedia, isOnboarding }) => {
      return await uploadUserMedia({
        authToken: token,
        userMedia,
        isOnboarding: isOnboarding ?? false,
      });
    },
    onMutate: ({ userMedia }) => {
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (prev: UserProfile) => {
          return {
            ...prev,
            userMedia: userMedia,
          };
        }
      );
    },
    onSuccess: ({ data }) => {
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (prev: UserProfile) => {
          return {
            ...prev,
            poseChallengeLog: {
              poseChallengeState: data.pose_challenge_log.pose_challenge_state,
              url: data.pose_challenge_log.url,
            },
            verificationState: data.verification_state,
            humanFaceReviewState: data.human_face_review_state,
            userMedia: data.user_gallery_media.map((media) => {
              return {
                mediaType: media.media_type,
                photoUrl: media.photo_url,
                cloudinaryPublicId: media.cloudinary_public_id,
                externalSource: media.external_source,
                externalId: media.external_id,
                userMediaId: media.user_media_id,
                humanFaceReviewState: media.human_face_review_state,
                isVerified: media.is_verified,
                verificationState: media.verification_state,
              };
            }),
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

export default useUserMediaMutation;
