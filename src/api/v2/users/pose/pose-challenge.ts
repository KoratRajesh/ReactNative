import { fetcher, getHeaders } from '@api/utils';

const URL = '/v2/users/pose-challenge';
const getPoseChallengeImage = async ({ authToken }) => {
  const response = await fetcher<{ data: { url: string } }>(URL, {
    headers: getHeaders({ authToken }),
  });
  return response.data.url;
};

const postPoseChallengePhoto = async ({ authToken, userImage }) => {
  const response = await fetcher<{
    data: {
      pose_challenge_state: string;
      profile_verification_state: string;
    };
  }>(URL, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify({
      url: userImage,
    }),
  });
  console.log('response', response);
  return 'response.verification_status';
};

export { postPoseChallengePhoto, getPoseChallengeImage };
