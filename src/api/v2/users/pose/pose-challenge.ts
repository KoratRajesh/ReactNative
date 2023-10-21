import { fetcher, getHeaders } from '@api/utils';

const URL = '/v2/users/pose-challenge';
const getPoseChallengeImage = async ({ authToken }) => {
  const response = await fetcher<{ data: { url: string } }>(URL, {
    headers: getHeaders({ authToken }),
  });
  return response.data.url;
};

const postPoseChallengePhoto = async ({ authToken, userImage, publicId }) => {
  const response = await fetcher<{
    data: {
      pose_challenge_log: {
        url: string;
        pose_challenge_state: 'REJECTED' | 'NA' | 'UNDER_REVIEW' | 'VERIFIED';
      };
      profile_verification_state:
        | 'NA'
        | 'UNDER_REVIEW'
        | 'UNDER_REVIEW__FACE_NOT_MATCH'
        | 'UNDER_REVIEW__POSE_NOT_MATCH'
        | 'REJECTED__FACE_NOT_MATCH'
        | 'REJECTED__POSE_NOT_MATCH'
        | 'VERIFIED'
        | 'REJECTED'
        | 'OLD_PROFILE_PHOTO_REINSTATED';
    };
  }>(URL, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify({
      url: userImage,
      cloudinary_public_id: publicId,
    }),
  });
  console.log('response', response);
  return response;
};

export { postPoseChallengePhoto, getPoseChallengeImage };
