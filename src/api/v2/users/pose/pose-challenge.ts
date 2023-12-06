import { fetcher, getHeaders } from '@api/utils';
import { PhotoPoseArgs } from './types';

const URL = '/v2/users/pose-challenge';
const getPoseChallengeImage = async ({ authToken }) => {
  const response = await fetcher<{ data: { url: string } }>(URL, {
    headers: getHeaders({ authToken }),
  });
  return response.data.url;
};
const MS_API = `${URL}-ms`;

const postPoseChallengePhoto = async ({
  authToken,
  upload_id,
  url_meta,
  uploadToMsServer,
}: PhotoPoseArgs) => {
  const msBody = {
    upload_id,
    url_meta,
  };
  const apiBody = {
    url: url_meta,
    cloudinary_public_id: upload_id,
  };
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
  }>(uploadToMsServer ? MS_API : URL, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify(uploadToMsServer ? msBody : apiBody),
  });
  return response;
};

export { postPoseChallengePhoto, getPoseChallengeImage };
