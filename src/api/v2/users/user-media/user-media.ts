import { fetcher, getHeaders } from '@api/utils';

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
  }>('/v1/users/user-media/gallery', {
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

export { uploadUserMedia };

interface UploadMediaPayload {
  authToken: string;
  userMedia: {
    mediaType: string;
    photoUrl: string;
    userMediaId: number;
  }[];
}
