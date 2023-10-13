import { fetcher, getHeaders } from '@api/utils';

const BASE_URL = '/v2/users/user-media/gallery';

const uploadUserMedia = async ({
  userMedia,
  authToken,
}: UploadMediaPayload) => {
  const response = await fetcher<{
    data: {
      verification_state: string;
      is_profile_verified: boolean;
      human_face_review_state: string;
    };
  }>(`${BASE_URL}`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify({
      user_media_gallery: userMedia.map((item) => {
        return {
          media_type: item.mediaType,
          photo_url: item.photoUrl,
          user_media_id: item.userMediaId,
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
  }[];
}
