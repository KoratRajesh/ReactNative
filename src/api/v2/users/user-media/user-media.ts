import { fetcher, getHeaders } from '@api/utils';

const BASE_URL = '/v2/users/user-media';

const uploadUserMedia = async ({
  userMedia,
  authToken,
}: UploadMediaPayload) => {
  const response = await fetcher<{
    data: {
      human_face_review_state:
        | 'APPROVED'
        | 'UNDER_REVIEW'
        | 'CHALLENGED'
        | 'NA'
        | 'PARTIAL_HUMAN_FACE'
        | 'NO_HUMAN_FACE'
        | 'REJECTED';
      is_profile_verified: boolean;
      is_incognito_enabled: boolean;
      pose_challenge_log: {
        pose_challenge_state: 'NA' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED';
        url: string;
      };
      old_order_state: 'REINSTATED' | 'DEFAULT';
      verification_state:
        | 'NA'
        | 'UNDER_REVIEW'
        | 'UNDER_REVIEW__FACE_NOT_MATCH'
        | 'UNDER_REVIEW__POSE_NOT_MATCH'
        | 'REJECTED__FACE_NOT_MATCH'
        | 'REJECTED__POSE_NOT_MATCH'
        | 'VERIFIED'
        | 'REJECTED'
        | 'OLD_PROFILE_PHOTO_REINSTATED';
      user_gallery_media: [
        {
          cloudinary_public_id: string;
          external_id: string;
          external_source: string;
          user_media_id: number;
          media_type: string;
          photo_url: string;
        }
      ];
    };
  }>(`${BASE_URL}/gallery`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify({
      user_media_gallery: userMedia.map((item) => {
        return {
          media_type: item.mediaType,
          photo_url: item.photoUrl,
          user_media_id: item.userMediaId,
          cloudinary_public_id: item.publicId,
          external_id: item.externalId,
          external_source: item.externalSource,
        };
      }),
    }),
  });

  return response;
};

const challengeProfilePhoto = async ({ authToken }) => {
  const response = await fetcher<{ data: { success: boolean } }>(
    `${BASE_URL}/challenge/face-review`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  return response;
};

export { uploadUserMedia, challengeProfilePhoto };

interface UploadMediaPayload {
  authToken: string;
  userMedia: {
    mediaType: string;
    photoUrl: string;
    userMediaId: number;
    publicId?: string;
    externalSource?: string;
    externalId?: string;
  }[];
}
