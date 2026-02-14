import { fetcher, getHeaders } from '@api/utils';

import { HumanFaceReviewState } from '@types';
import { UploadMediaPayload } from './types';
import { VerificationState } from '../profiles/types';

const BASE_URL = '/v2/users/user-media';

const uploadUserMedia = async ({
  userMedia,
  authToken,
  isOnboarding,
}: UploadMediaPayload) => {
  const response = await fetcher<{
    data: {
      profile_completion_percentage: number;
      human_face_review_state: HumanFaceReviewState;
      is_profile_verified: boolean;
      is_incognito_enabled: boolean;
      pose_challenge_log: {
        pose_challenge_state: 'NA' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED';
        url: string;
      };
      old_order_state: 'REINSTATED' | 'DEFAULT';
      verification_state: VerificationState;
      user_gallery_media: [
        {
          cloudinary_public_id: string;
          external_id: string;
          external_source: string;
          user_media_id: number;
          media_type: string;
          photo_url: string;
          human_face_review_state: HumanFaceReviewState;
          is_verified: boolean;
          verification_state: VerificationState;
          caption?: string;
        }
      ];
    };
  }>(`${BASE_URL}/gallery?onboarding=${isOnboarding}`, {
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
          caption: item.caption || null,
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
