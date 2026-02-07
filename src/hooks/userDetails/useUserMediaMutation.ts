import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { PhotoQuery } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/hooks/useSelectedGalleryPhotos/usePhotosQuery';
import { TransformedData as PhotosData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { UserProfile } from '@types';
import { uploadUserMedia } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';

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
        QueryKeyGenerator.PhotoGallery(),
        (prev: PhotoQuery) => {
          if (!prev) return prev;
          const newMap = new Map<string, PhotosData>();
          data.user_gallery_media.forEach((item) => {
            newMap.set(item.user_media_id.toString(), {
              cloudinary: item.photo_url,
              local: item.photo_url,
              status: 'success',
              uuid: item.user_media_id.toString(),
              id: item.user_media_id,
              caption: item.caption,
            });
          });
          return {
            selectedPhotos: newMap,
          };
        }
      );
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (prev: UserProfile) => {
          return {
            ...prev,
            poseChallengeLog: {
              poseChallengeState: data.pose_challenge_log.pose_challenge_state,
              url: data.pose_challenge_log.url,
            },
            profileCompletionPercentage: data.profile_completion_percentage,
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
                caption: media.caption,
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

export default useUserMediaMutation;
