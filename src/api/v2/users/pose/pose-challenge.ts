import { fetcher, getHeaders } from '@api/utils';
import {
  FetchSessionIdPayload,
  FetchSessionIdResponse,
  FetchSessionResultsPayload,
  PhotoPoseArgs,
  VerificationResponse,
} from './types';

const URL = '/v2/users/pose-challenge';
const LIVENESS_URL = '/v2/users/liveness-challenge';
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
  const response = await fetcher<VerificationResponse>(
    uploadToMsServer ? MS_API : URL,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(uploadToMsServer ? msBody : apiBody),
    }
  );
  return response;
};

const fetchLivenessSessionId = async ({ authToken }: FetchSessionIdPayload) => {
  const { data } = await fetcher<FetchSessionIdResponse>(
    `${LIVENESS_URL}/session-id`,
    {
      headers: getHeaders({ authToken }),
    }
  );

  if (!data.session_id) {
    throw new Error('Failed to fetch session id');
  }

  return {
    sessionId: data.session_id ?? '',
  };
};

const fetchLivenessResults = async ({
  authToken,
  errorText,
  sessionId,
}: FetchSessionResultsPayload) => {
  const { data } = await fetcher<VerificationResponse>(
    `${LIVENESS_URL}/${sessionId}/results`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({ error_text: errorText }),
    }
  );

  return data;
};

export {
  fetchLivenessResults,
  fetchLivenessSessionId,
  getPoseChallengeImage,
  postPoseChallengePhoto,
};
